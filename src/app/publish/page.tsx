
"use client";

import { useState, useMemo, useRef, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Loader2, Image as ImageIcon, CheckCircle2, X, Wallet } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useFirestore, useUser, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';
import { AIPropertyDescriptionGenerator } from '@/components/AIPropertyDescriptionGenerator';
import { PropertyType, PaymentFrequency } from '@/types/property';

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
    propertyType: 'casa' as PropertyType,
    location: '',
    price: '', // Renda mensal
    commissionStrategy: 'add_to_tenant' as 'add_to_tenant' | 'absorb_by_landlord',
    paymentFrequency: '1 mês' as PaymentFrequency,
    currentCondition: 'Em excelente estado',
  });

  useEffect(() => {
    if (!isUserLoading && !user) {
      toast({
        title: "Acesso Restrito",
        description: "Inicie sessão para arrendar o seu imóvel.",
        variant: "destructive"
      });
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const basePrice = Number(formData.price) || 0;
  const commissionValue = (basePrice * APP_FEE_PERCENTAGE) / 100;

  const priceCalculations = useMemo(() => {
    if (formData.commissionStrategy === 'add_to_tenant') {
      return {
        finalPrice: basePrice + commissionValue,
        landlordReceives: basePrice,
      };
    } else {
      return {
        finalPrice: basePrice,
        landlordReceives: basePrice - commissionValue,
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
      transactionType: 'arrendamento',
      location: formData.location,
      basePrice,
      finalPrice: priceCalculations.finalPrice,
      commissionStrategy: formData.commissionStrategy,
      price: priceCalculations.finalPrice,
      sizeInSquareMeters: 0,
      currentCondition: formData.currentCondition,
      isPublished: true,
      status: 'disponivel',
      sellerId: user.uid,
      sellerName: user.displayName || 'Proprietário polasp',
      allowNegotiation: false,
      paymentTerms: {
        fullPaymentOnly: true,
        allowInstallments: false,
        minDownPaymentValue: priceCalculations.finalPrice,
        maxDurationMonths: 1,
        paymentFrequency: formData.paymentFrequency
      },
      images: imagePreviews,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    toast({ title: "Imóvel Publicado!", description: "O seu imóvel já está na montra de arrendamentos." });
    setTimeout(() => router.push('/my-properties'), 1500);
  };

  if (isUserLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <Navbar />
      <main className="container px-4 mx-auto pt-8">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-2xl md:text-4xl font-black font-headline text-primary uppercase tracking-tighter">Arrendar no polasp</h1>
            <p className="text-slate-500 text-sm font-bold">Coloque a sua casa no mercado de aluguer seguro.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <Card className="rounded-[2rem] border-none shadow-xl overflow-hidden bg-white">
              <CardHeader className="p-6 md:p-8">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-lg font-black uppercase tracking-tighter">Fotos da Casa</CardTitle>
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Tipo de Imóvel</Label>
                  <Select value={formData.propertyType} onValueChange={(v: any) => setFormData(p => ({...p, propertyType: v}))}>
                    <SelectTrigger className="h-14 rounded-2xl bg-slate-50 border-none font-bold">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="casa">Casa / Vivenda</SelectItem>
                      <SelectItem value="apartamento">Apartamento</SelectItem>
                      <SelectItem value="quarto">Quarto</SelectItem>
                      <SelectItem value="escritorio">Escritório</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Título do Anúncio</Label>
                  <Input required className="h-14 rounded-2xl bg-slate-50 border-none font-bold" value={formData.title} onChange={e => setFormData(p => ({...p, title: e.target.value}))} />
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Localização</Label>
                  <Input required className="h-14 rounded-2xl bg-slate-50 border-none font-bold" value={formData.location} onChange={e => setFormData(p => ({...p, location: e.target.value}))} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center mb-1">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Descrição</Label>
                  <AIPropertyDescriptionGenerator 
                    formData={{
                      ...formData, 
                      sizeInSquareMeters: 0, 
                      amenities: [], 
                      uniqueSellingPoints: [], 
                      paymentOptions: formData.paymentFrequency,
                      propertyType: formData.propertyType === 'casa' ? 'casa acabada' : 'casa acabada' 
                    }} 
                    onGenerated={(d) => setFormData(p => ({...p, description: d}))} 
                  />
                </div>
                <Textarea className="min-h-[120px] rounded-2xl bg-slate-50 border-none font-bold" value={formData.description} onChange={e => setFormData(p => ({...p, description: e.target.value}))} />
              </div>
            </Card>

            <Card className="rounded-[2rem] border-none shadow-xl bg-white p-6 md:p-8 space-y-6">
              <Label className="text-xl font-black uppercase text-primary">Renda e Pagamento</Label>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Renda Mensal (AOA)</Label>
                    <Input type="number" required className="h-14 font-black rounded-2xl bg-slate-50 border-none text-primary" placeholder="0" value={formData.price} onChange={e => setFormData(p => ({...p, price: e.target.value}))} />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Frequência de Pagamento</Label>
                    <Select value={formData.paymentFrequency} onValueChange={(v: any) => setFormData(p => ({...p, paymentFrequency: v}))}>
                      <SelectTrigger className="h-14 rounded-2xl bg-slate-50 border-none font-bold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1 mês">Mensal (1 Mês)</SelectItem>
                        <SelectItem value="3 meses">Trimestral (3 Meses)</SelectItem>
                        <SelectItem value="6 meses">Semestral (6 Meses)</SelectItem>
                        <SelectItem value="1 ano">Anual (1 Ano)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="bg-primary/5 p-6 rounded-[2rem] border border-primary/10 grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-[9px] font-black uppercase text-slate-400">Renda na Montra</p>
                    <p className="text-lg font-black text-primary">
                      {new Intl.NumberFormat('pt-AO').format(priceCalculations.finalPrice)} AOA
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase text-slate-400">Vais Receber</p>
                    <p className="text-lg font-black text-emerald-600">
                      {new Intl.NumberFormat('pt-AO').format(priceCalculations.landlordReceives)} AOA
                    </p>
                  </div>
                </div>

                <div className="bg-blue-50/50 p-4 rounded-xl flex items-start gap-3 border border-blue-100">
                  <Wallet className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-blue-800 font-medium">
                    Ao publicar, você concorda que o inquilino deverá pagar adiantado o equivalente a <strong>{formData.paymentFrequency}</strong> de renda.
                  </p>
                </div>
              </div>
            </Card>

            <Button type="submit" disabled={isSubmitting} className="w-full h-16 text-xl font-black uppercase rounded-[2rem] bg-primary shadow-xl shadow-primary/20">
              {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : <><CheckCircle2 className="mr-2 h-6 w-6" /> Publicar Arrendamento</>}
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
