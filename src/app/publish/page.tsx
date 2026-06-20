
"use client";

import { useState, useMemo, useRef, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Loader2, Camera, Image as ImageIcon, CheckCircle2, MessageSquare, X, Landmark, Key } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useFirestore, useUser, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';
import { AIPropertyDescriptionGenerator } from '@/components/AIPropertyDescriptionGenerator';
import { TransactionType } from '@/types/property';

const APP_FEE_PERCENTAGE = 10;
const MAX_IMAGES = 3;

export default function PublishPage() {
  const router = useRouter();
  const db = useFirestore();
  const { user, isUserLoading } = useUser();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    propertyType: 'terreno' as 'terreno' | 'casa inacabada' | 'casa acabada',
    transactionType: 'venda' as TransactionType,
    location: '',
    price: '', 
    commissionStrategy: 'add_to_buyer' as 'add_to_buyer' | 'absorb_by_seller',
    allowNegotiation: true,
    size: '',
    currentCondition: '',
    paymentOptions: 'parcelado' as 'vista' | 'parcelado',
    minDownPaymentValue: '', 
    maxDuration: 12,
  });

  useEffect(() => {
    if (!isUserLoading && !user) {
      toast({
        title: "Acesso Restrito",
        description: "Inicie sessão para publicar o seu imóvel.",
        variant: "destructive"
      });
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const basePrice = Number(formData.price) || 0;
  const commissionValue = (basePrice * APP_FEE_PERCENTAGE) / 100;

  const priceCalculations = useMemo(() => {
    if (formData.commissionStrategy === 'add_to_buyer') {
      return {
        finalPrice: basePrice + commissionValue,
        sellerReceives: basePrice,
        commissionPaidBy: 'Comprador'
      };
    } else {
      return {
        finalPrice: basePrice,
        sellerReceives: basePrice - commissionValue,
        commissionPaidBy: 'Vendedor'
      };
    }
  }, [basePrice, formData.commissionStrategy, commissionValue]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remainingSlots = MAX_IMAGES - imagePreviews.length;
    const filesToProcess = files.slice(0, remainingSlots);

    filesToProcess.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => {
          if (prev.length < MAX_IMAGES) return [...prev, reader.result as string];
          return prev;
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return router.push('/login');
    if (imagePreviews.length === 0) {
      toast({ title: "Foto Obrigatória", description: "Adicione pelo menos uma imagem.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    
    addDocumentNonBlocking(collection(db, 'public_imoveis'), {
      title: formData.title,
      description: formData.description,
      type: formData.propertyType,
      transactionType: formData.transactionType,
      location: formData.location,
      basePrice,
      finalPrice: priceCalculations.finalPrice,
      commissionStrategy: formData.commissionStrategy,
      price: priceCalculations.finalPrice,
      sizeInSquareMeters: Number(formData.size),
      currentCondition: formData.currentCondition,
      isPublished: true,
      status: 'disponivel',
      sellerId: user.uid,
      sellerName: user.displayName || 'Utilizador polasp',
      allowNegotiation: formData.allowNegotiation,
      paymentTerms: {
        fullPaymentOnly: formData.paymentOptions === 'vista' || formData.transactionType === 'arrendamento',
        allowInstallments: formData.paymentOptions === 'parcelado' && formData.transactionType === 'venda',
        minDownPaymentValue: Number(formData.minDownPaymentValue) || priceCalculations.finalPrice,
        maxDurationMonths: formData.maxDuration
      },
      images: imagePreviews,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    toast({ title: "Anúncio Publicado!", description: "O seu imóvel já está na montra." });
    setTimeout(() => router.push('/my-properties'), 1500);
  };

  if (isUserLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <Navbar />
      <main className="container px-4 mx-auto pt-8">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-2xl md:text-4xl font-black font-headline text-primary uppercase tracking-tighter">Publicar no polasp</h1>
            <p className="text-slate-500 text-sm font-bold">Venda ou arrende o seu imóvel com total segurança.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <Card className="rounded-[2rem] border-none shadow-xl overflow-hidden bg-white">
              <CardHeader className="p-6 md:p-8">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-lg font-black uppercase tracking-tighter">Fotos do Imóvel</CardTitle>
                    <CardDescription className="text-xs font-bold text-slate-400">Máximo {MAX_IMAGES} fotos.</CardDescription>
                  </div>
                  <Badge variant="outline" className="font-black text-xs">{imagePreviews.length}/{MAX_IMAGES}</Badge>
                </div>
              </CardHeader>
              <CardContent className="px-4 pb-8 md:px-8">
                <div className="space-y-4">
                  {imagePreviews.length > 0 && (
                    <div className={`grid gap-2 ${
                      imagePreviews.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                    }`}>
                      {imagePreviews.map((img, idx) => (
                        <div key={idx} className={`relative group rounded-2xl overflow-hidden border-2 border-slate-100 ${imagePreviews.length === 3 && idx === 0 ? 'row-span-2' : 'aspect-square'}`}>
                          <img src={img} className="w-full h-full object-cover cursor-pointer" alt="Preview" onClick={() => setSelectedImage(img)} />
                          <Button 
                            type="button" 
                            variant="destructive" 
                            size="icon" 
                            className="absolute top-2 right-2 h-7 w-7 rounded-full opacity-0 group-hover:opacity-100"
                            onClick={() => removeImage(idx)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {imagePreviews.length < MAX_IMAGES && (
                    <div className="flex flex-col items-center justify-center border-4 border-dashed border-slate-100 rounded-[2rem] p-8 bg-slate-50/50 text-center">
                      <ImageIcon className="h-10 w-10 text-slate-200 mb-4" />
                      <Button type="button" onClick={() => fileInputRef.current?.click()} variant="outline" className="rounded-xl border-primary text-primary font-black uppercase text-xs">Adicionar Fotos</Button>
                      <input type="file" accept="image/*" multiple className="hidden" ref={fileInputRef} onChange={handleFileChange} />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-[2rem] border-none shadow-xl bg-white p-6 md:p-8 space-y-6">
              <div className="space-y-4">
                <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Tipo de Negócio</Label>
                <RadioGroup 
                  value={formData.transactionType} 
                  onValueChange={(v: TransactionType) => setFormData(p => ({...p, transactionType: v}))}
                  className="grid grid-cols-2 gap-4"
                >
                  <Label htmlFor="t1" className="flex flex-col items-center gap-3 p-5 rounded-2xl border-2 cursor-pointer transition-all [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/5">
                    <RadioGroupItem value="venda" id="t1" className="sr-only" />
                    <Landmark className="h-6 w-6 text-primary" />
                    <span className="font-black text-xs uppercase">Venda</span>
                  </Label>
                  <Label htmlFor="t2" className="flex flex-col items-center gap-3 p-5 rounded-2xl border-2 cursor-pointer transition-all [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/5">
                    <RadioGroupItem value="arrendamento" id="t2" className="sr-only" />
                    <Key className="h-6 w-6 text-primary" />
                    <span className="font-black text-xs uppercase">Arrendamento</span>
                  </Label>
                </RadioGroup>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">O que está a anunciar?</Label>
                  <Select value={formData.propertyType} onValueChange={(v: any) => setFormData(p => ({...p, propertyType: v}))}>
                    <SelectTrigger className="h-14 rounded-2xl bg-slate-50 border-none font-bold">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="terreno">Terreno</SelectItem>
                      <SelectItem value="casa inacabada">Casa Inacabada</SelectItem>
                      <SelectItem value="casa acabada">Casa Acabada</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Título do Anúncio</Label>
                  <Input required className="h-14 rounded-2xl bg-slate-50 border-none font-bold" value={formData.title} onChange={e => setFormData(p => ({...p, title: e.target.value}))} />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Localização</Label>
                  <Input required className="h-14 rounded-2xl bg-slate-50 border-none font-bold" value={formData.location} onChange={e => setFormData(p => ({...p, location: e.target.value}))} />
                </div>
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Tamanho (m²)</Label>
                  <Input type="number" required className="h-14 rounded-2xl bg-slate-50 border-none font-bold" value={formData.size} onChange={e => setFormData(p => ({...p, size: e.target.value}))} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center mb-1">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Descrição</Label>
                  <AIPropertyDescriptionGenerator 
                    formData={{
                      ...formData, 
                      sizeInSquareMeters: Number(formData.size), 
                      amenities: [], 
                      uniqueSellingPoints: [], 
                      paymentOptions: formData.transactionType === 'venda' ? formData.paymentOptions : 'mensal'
                    }} 
                    onGenerated={(d) => setFormData(p => ({...p, description: d}))} 
                  />
                </div>
                <Textarea className="min-h-[120px] rounded-2xl bg-slate-50 border-none font-bold" value={formData.description} onChange={e => setFormData(p => ({...p, description: e.target.value}))} />
              </div>
            </Card>

            <Card className="rounded-[2rem] border-none shadow-xl bg-white p-6 md:p-8 space-y-6">
              <Label className="text-xl font-black uppercase text-primary">
                {formData.transactionType === 'venda' ? 'Preço e Comissão' : 'Renda Mensal'}
              </Label>
              <div className="space-y-6">
                <Input type="number" required className="h-16 text-2xl font-black rounded-2xl bg-slate-50 border-none text-primary" placeholder={formData.transactionType === 'venda' ? "Valor Base (AOA)" : "Renda (AOA / mês)"} value={formData.price} onChange={e => setFormData(p => ({...p, price: e.target.value}))} />
                
                {formData.transactionType === 'venda' && (
                  <>
                    <div className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                      <div className="flex items-center gap-3">
                        <MessageSquare className="h-5 w-5 text-primary" />
                        <div><p className="font-black text-xs uppercase">Permitir Negociação</p></div>
                      </div>
                      <Switch checked={formData.allowNegotiation} onCheckedChange={(c) => setFormData(p => ({...p, allowNegotiation: c}))} />
                    </div>
                    <RadioGroup value={formData.commissionStrategy} onValueChange={(v: any) => setFormData(p => ({...p, commissionStrategy: v}))} className="grid grid-cols-2 gap-4">
                      <Label htmlFor="s1" className="flex flex-col gap-1 p-4 rounded-2xl border-2 cursor-pointer [&:has([data-state=checked])]:border-primary">
                        <RadioGroupItem value="add_to_buyer" id="s1" className="sr-only" />
                        <span className="font-black text-[10px] uppercase">Somar Taxa</span>
                        <span className="text-[8px] text-slate-400 uppercase">Comprador paga</span>
                      </Label>
                      <Label htmlFor="s2" className="flex flex-col gap-1 p-4 rounded-2xl border-2 cursor-pointer [&:has([data-state=checked])]:border-primary">
                        <RadioGroupItem value="absorb_by_seller" id="s2" className="sr-only" />
                        <span className="font-black text-[10px] uppercase">Absorver Taxa</span>
                        <span className="text-[8px] text-slate-400 uppercase">Vendedor paga</span>
                      </Label>
                    </RadioGroup>
                  </>
                )}

                <div className="bg-primary/5 p-6 rounded-[2rem] border border-primary/10 grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-[9px] font-black uppercase text-slate-400">Preço de Montra</p>
                    <p className="text-lg font-black text-primary">
                      {new Intl.NumberFormat('pt-AO').format(priceCalculations.finalPrice)} AOA
                      {formData.transactionType === 'arrendamento' && '/mês'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase text-slate-400">Vais Receber</p>
                    <p className="text-lg font-black text-emerald-600">
                      {new Intl.NumberFormat('pt-AO').format(priceCalculations.sellerReceives)} AOA
                      {formData.transactionType === 'arrendamento' && '/mês'}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <Button type="submit" disabled={isSubmitting} className="w-full h-16 text-xl font-black uppercase rounded-[2rem] bg-primary shadow-xl shadow-primary/20">
              {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : <><CheckCircle2 className="mr-2 h-6 w-6" /> Publicar no polasp</>}
            </Button>
          </form>
        </div>
      </main>

      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-[100vw] h-[100vh] p-0 border-none bg-black/90 flex items-center justify-center z-[100]">
          <DialogTitle className="sr-only">Visualização de Foto</DialogTitle>
          {selectedImage && (
            <div className="relative w-full h-full flex items-center justify-center">
              <img src={selectedImage} className="max-w-full max-h-full object-contain" alt="Fullscreen" />
              <Button variant="ghost" size="icon" className="absolute top-4 right-4 text-white" onClick={() => setSelectedImage(null)}><X className="h-6 w-6" /></Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
