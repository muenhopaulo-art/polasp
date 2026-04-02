
"use client";

import { useState, useEffect, useRef, useMemo, Suspense } from 'react';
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
import { Loader2, Camera, Image as ImageIcon, Sparkles, Info, CheckCircle2, ChevronLeft, Save, MessageSquare } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFirestore, useUser, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { AIPropertyDescriptionGenerator } from '@/components/AIPropertyDescriptionGenerator';
import { Property } from '@/types/property';

const APP_FEE_PERCENTAGE = 10;

function EditPropertyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const db = useFirestore();
  const { user } = useUser();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const propertyRef = useMemoFirebase(() => id ? doc(db, 'public_imoveis', id) : null, [db, id]);
  const { data: property, isLoading: isPropertyLoading } = useDoc<Property>(propertyRef);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    propertyType: 'terreno' as 'terreno' | 'casa inacabada' | 'casa acabada',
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
    if (property) {
      if (user && property.sellerId !== user.uid) {
        router.push('/');
        return;
      }

      setFormData({
        title: property.title || '',
        description: property.description || '',
        propertyType: property.type as any,
        location: property.location || '',
        price: property.basePrice?.toString() || property.price?.toString() || '',
        commissionStrategy: property.commissionStrategy || 'add_to_buyer',
        allowNegotiation: property.allowNegotiation ?? true,
        size: property.sizeInSquareMeters?.toString() || '',
        currentCondition: property.currentCondition || '',
        paymentOptions: property.paymentTerms?.allowInstallments ? 'parcelado' : 'vista',
        minDownPaymentValue: property.paymentTerms?.minDownPaymentValue?.toString() || '',
        maxDuration: property.paymentTerms?.maxDurationMonths || 12,
      });
      if (property.images && property.images.length > 0) {
        setImagePreview(property.images[0]);
      }
    }
  }, [property, user, router]);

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

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        setImagePreview(canvas.toDataURL('image/jpeg', 0.8));
        setShowCamera(false);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id) return;

    setIsSubmitting(true);
    
    updateDocumentNonBlocking(doc(db, 'public_imoveis', id), {
      title: formData.title,
      description: formData.description,
      type: formData.propertyType,
      location: formData.location,
      basePrice: basePrice,
      finalPrice: priceCalculations.finalPrice,
      commissionStrategy: formData.commissionStrategy,
      price: priceCalculations.finalPrice,
      sizeInSquareMeters: Number(formData.size),
      currentCondition: formData.currentCondition,
      allowNegotiation: formData.allowNegotiation,
      paymentTerms: {
        fullPaymentOnly: formData.paymentOptions === 'vista',
        allowInstallments: formData.paymentOptions === 'parcelado',
        minDownPaymentValue: Number(formData.minDownPaymentValue) || priceCalculations.finalPrice,
        maxDurationMonths: formData.maxDuration
      },
      images: imagePreview ? [imagePreview] : property?.images || [],
      updatedAt: new Date().toISOString(),
    });

    toast({ title: "Anúncio Atualizado!", description: "As alterações foram guardadas com sucesso." });
    setTimeout(() => router.push(`/property-detail?id=${id}`), 1500);
  };

  if (isPropertyLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 pb-24">
      <Navbar />
      <main className="container px-4 mx-auto pt-8">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => router.back()}>
              <ChevronLeft className="h-6 w-6" />
            </Button>
            <div className="space-y-1">
              <h1 className="text-2xl md:text-3xl font-black font-headline text-primary uppercase tracking-tighter">Editar Anúncio</h1>
              <p className="text-muted-foreground text-xs md:text-sm">Atualize os dados da sua propriedade.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <Card className="rounded-[2rem] border-none shadow-xl overflow-hidden bg-white">
              <CardHeader className="p-6 md:p-8">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <ImageIcon className="h-5 w-5 text-accent" /> Fotos do Imóvel
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-8 md:px-8">
                <div className="flex flex-col items-center justify-center border-4 border-dashed border-muted rounded-[2rem] p-6 bg-muted/20 min-h-[250px] md:min-h-[300px] relative overflow-hidden">
                  {showCamera ? (
                    <div className="w-full space-y-4 animate-in fade-in zoom-in-95">
                      <video ref={videoRef} className="w-full rounded-2xl shadow-2xl" autoPlay muted playsInline />
                      <div className="flex gap-2">
                        <Button type="button" onClick={capturePhoto} className="flex-1 h-12 rounded-xl bg-accent font-bold text-xs">Capturar</Button>
                        <Button type="button" variant="outline" onClick={() => setShowCamera(false)} className="rounded-xl h-12 text-xs">Cancelar</Button>
                      </div>
                    </div>
                  ) : imagePreview ? (
                    <div className="relative w-full group">
                      <img src={imagePreview} className="w-full rounded-2xl shadow-xl" alt="Preview" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col md:flex-row items-center justify-center gap-3 p-4">
                        <Button type="button" onClick={() => setShowCamera(true)} variant="secondary" className="rounded-xl h-12 w-full md:w-auto text-xs"><Camera className="mr-2 h-4 w-4" /> Nova Foto</Button>
                        <Button type="button" onClick={() => fileInputRef.current?.click()} variant="secondary" className="rounded-xl h-12 w-full md:w-auto text-xs"><ImageIcon className="mr-2 h-4 w-4" /> Trocar</Button>
                      </div>
                    </div>
                  ) : null}
                  <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-[2rem] border-none shadow-xl bg-white p-6 md:p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="font-bold text-xs ml-1">Tipo de Propriedade</Label>
                  <Select value={formData.propertyType} onValueChange={(v: any) => setFormData(p => ({...p, propertyType: v}))}>
                    <SelectTrigger className="h-14 rounded-2xl bg-muted/20 border-none font-bold text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="terreno">Terreno</SelectItem>
                      <SelectItem value="casa inacabada">Casa Inacabada</SelectItem>
                      <SelectItem value="casa acabada">Casa Acabada</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="font-bold text-xs ml-1">Título</Label>
                  <Input required className="h-14 rounded-2xl bg-muted/20 border-none text-sm" value={formData.title} onChange={e => setFormData(p => ({...p, title: e.target.value}))} />
                </div>
                <div className="space-y-2">
                  <Label className="font-bold text-xs ml-1">Localização</Label>
                  <Input required className="h-14 rounded-2xl bg-muted/20 border-none text-sm" value={formData.location} onChange={e => setFormData(p => ({...p, location: e.target.value}))} />
                </div>
                <div className="space-y-2">
                  <Label className="font-bold text-xs ml-1">Área (m²)</Label>
                  <Input type="number" required className="h-14 rounded-2xl bg-muted/20 border-none text-sm" value={formData.size} onChange={e => setFormData(p => ({...p, size: e.target.value}))} />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-1">
                  <Label className="font-bold text-xs ml-1">Descrição</Label>
                  <AIPropertyDescriptionGenerator 
                    formData={{
                      propertyType: formData.propertyType,
                      location: formData.location,
                      sizeInSquareMeters: Number(formData.size),
                      currentCondition: formData.currentCondition,
                      paymentOptions: formData.paymentOptions === 'parcelado' ? 'parcelamento' : 'pagamento à vista',
                      amenities: [],
                      uniqueSellingPoints: []
                    }}
                    onGenerated={(desc) => setFormData(p => ({...p, description: desc}))}
                  />
                </div>
                <Textarea className="min-h-[150px] rounded-2xl bg-muted/20 border-none p-4 text-sm" value={formData.description} onChange={e => setFormData(p => ({...p, description: e.target.value}))} />
              </div>
            </Card>

            <Card className="rounded-[2rem] border-none shadow-xl bg-white p-6 md:p-8 space-y-8">
              <Label className="text-lg md:text-xl font-black font-headline text-primary uppercase block">Preço e Comissões</Label>
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="font-bold text-xs ml-1">Valor Base (AOA)</Label>
                  <Input type="number" required className="h-16 text-xl md:text-2xl font-black rounded-2xl bg-muted/20 border-none text-primary" value={formData.price} onChange={e => setFormData(p => ({...p, price: e.target.value}))} />
                </div>

                <div className="flex items-center justify-between p-5 md:p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 group gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center shadow-sm group-has-[:checked]:bg-primary/10 transition-colors shrink-0">
                      <MessageSquare className="h-5 w-5 text-slate-400 group-has-[:checked]:text-primary" />
                    </div>
                    <div className="space-y-0.5">
                      <Label htmlFor="negotiable-edit" className="font-black text-[10px] md:text-sm uppercase cursor-pointer">Permitir Negociação</Label>
                      <p className="text-[9px] text-muted-foreground font-medium">Aceitar propostas externas.</p>
                    </div>
                  </div>
                  <Switch 
                    id="negotiable-edit" 
                    checked={formData.allowNegotiation} 
                    onCheckedChange={(checked) => setFormData(p => ({...p, allowNegotiation: checked}))}
                  />
                </div>

                <RadioGroup value={formData.commissionStrategy} onValueChange={(v: any) => setFormData(p => ({...p, commissionStrategy: v}))} className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <Label htmlFor="s1" className="flex flex-col gap-2 p-5 rounded-2xl border-2 cursor-pointer hover:bg-muted/10 [&:has(:checked)]:border-primary">
                    <RadioGroupItem value="add_to_buyer" id="s1" className="sr-only" />
                    <span className="font-black text-xs uppercase">Somar ao Preço</span>
                  </Label>
                  <Label htmlFor="s2" className="flex flex-col gap-2 p-5 rounded-2xl border-2 cursor-pointer hover:bg-muted/10 [&:has(:checked)]:border-primary">
                    <RadioGroupItem value="absorb_by_seller" id="s2" className="sr-only" />
                    <span className="font-black text-xs uppercase">Absorver Taxa</span>
                  </Label>
                </RadioGroup>
                <div className="bg-primary/5 p-5 md:p-8 rounded-[2rem] border border-primary/10 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase text-muted-foreground">Preço na Montra</p>
                      <p className="text-lg md:text-xl font-black text-primary break-all">{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(priceCalculations.finalPrice)}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase text-muted-foreground">Vais Receber</p>
                      <p className="text-lg md:text-xl font-black text-emerald-600 break-all">{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(priceCalculations.sellerReceives)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <Button type="submit" disabled={isSubmitting} className="w-full h-16 md:h-20 text-lg md:text-2xl font-black uppercase rounded-[2rem] bg-primary shadow-2xl">
              {isSubmitting ? <Loader2 className="h-6 w-6 md:h-8 md:w-8 animate-spin" /> : <><Save className="mr-2 h-5 w-5 md:h-8 md:w-8" /> Guardar Alterações</>}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default function EditPropertyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>}>
      <EditPropertyContent />
    </Suspense>
  );
}
