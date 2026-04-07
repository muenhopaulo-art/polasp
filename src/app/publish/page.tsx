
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
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Loader2, Camera, Image as ImageIcon, CheckCircle2, MessageSquare, AlertCircle, X, Maximize2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useFirestore, useUser, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';
import { AIPropertyDescriptionGenerator } from '@/components/AIPropertyDescriptionGenerator';
import { Alert, AlertDescription } from '@/components/ui/alert';

const APP_FEE_PERCENTAGE = 10;
const MAX_IMAGES = 3;

export default function PublishPage() {
  const router = useRouter();
  const db = useFirestore();
  const { user, isUserLoading } = useUser();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [showCamera, setShowCamera] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

  // Proteção de Login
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

  useEffect(() => {
    if (showCamera) {
      const getCameraPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' } 
          });
          setHasCameraPermission(true);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          setShowCamera(false);
          toast({
            variant: 'destructive',
            title: 'Acesso Negado',
            description: 'Por favor, ative as permissões da câmara nas definições do seu navegador.',
          });
        }
      };
      getCameraPermission();
    } else if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
  }, [showCamera]);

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
      if (context && imagePreviews.length < MAX_IMAGES) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const newImage = canvas.toDataURL('image/jpeg', 0.8);
        setImagePreviews(prev => [...prev, newImage]);
        setShowCamera(false);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remainingSlots = MAX_IMAGES - imagePreviews.length;
    const filesToProcess = files.slice(0, remainingSlots);

    filesToProcess.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => {
          if (prev.length < MAX_IMAGES) {
            return [...prev, reader.result as string];
          }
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
    if (!user) {
      router.push('/login');
      return;
    }
    if (imagePreviews.length === 0) {
      toast({ title: "Foto Obrigatória", description: "Adicione pelo menos uma imagem do imóvel.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    
    addDocumentNonBlocking(collection(db, 'public_imoveis'), {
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
      isPublished: true,
      status: 'disponivel',
      sellerId: user.uid,
      sellerName: user.displayName || 'Vendedor LarAngola',
      allowNegotiation: formData.allowNegotiation,
      paymentTerms: {
        fullPaymentOnly: formData.paymentOptions === 'vista',
        allowInstallments: formData.paymentOptions === 'parcelado',
        minDownPaymentValue: Number(formData.minDownPaymentValue) || priceCalculations.finalPrice,
        maxDurationMonths: formData.maxDuration
      },
      images: imagePreviews,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    toast({ title: "Anúncio Publicado!", description: "O seu imóvel já está visível para milhares de angolanos." });
    setTimeout(() => router.push('/my-properties'), 2000);
  };

  if (isUserLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <Navbar />
      <main className="container px-4 mx-auto pt-8">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-2xl md:text-4xl font-black font-headline text-primary uppercase tracking-tighter">Publicar Imóvel</h1>
            <p className="text-slate-500 text-sm font-bold">Coloque o seu património na maior montra imobiliária de Angola.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <Card className="rounded-[2rem] border-none shadow-xl overflow-hidden bg-white">
              <CardHeader className="p-6 md:p-8">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-lg font-black flex items-center gap-2 uppercase tracking-tighter">
                      <ImageIcon className="h-5 w-5 text-accent" /> Fotos do Imóvel
                    </CardTitle>
                    <CardDescription className="text-xs font-bold text-slate-400">Adicione até {MAX_IMAGES} fotos. Clique para ver em ecrã total.</CardDescription>
                  </div>
                  <Badge variant="outline" className="font-black text-xs">{imagePreviews.length}/{MAX_IMAGES}</Badge>
                </div>
              </CardHeader>
              <CardContent className="px-4 pb-8 md:px-8">
                <div className="space-y-4">
                  {/* Mosaico de Previsão */}
                  {imagePreviews.length > 0 && !showCamera && (
                    <div className={`grid gap-2 ${
                      imagePreviews.length === 1 ? 'grid-cols-1' : 
                      imagePreviews.length === 2 ? 'grid-cols-2' : 'grid-cols-2'
                    }`}>
                      {imagePreviews.map((img, idx) => (
                        <div 
                          key={idx} 
                          className={`relative group rounded-2xl overflow-hidden border-2 border-white shadow-md ${
                            imagePreviews.length === 3 && idx === 0 ? 'row-span-2' : 'aspect-square'
                          }`}
                        >
                          <img 
                            src={img} 
                            className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform" 
                            alt={`Preview ${idx + 1}`}
                            onClick={() => setSelectedImage(img)}
                          />
                          <Button 
                            type="button" 
                            variant="destructive" 
                            size="icon" 
                            className="absolute top-2 right-2 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => { e.stopPropagation(); removeImage(idx); }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {showCamera ? (
                    <div className="w-full space-y-4 animate-in fade-in zoom-in-95">
                      <video ref={videoRef} className="w-full rounded-2xl shadow-2xl border-4 border-white" autoPlay muted playsInline />
                      <div className="flex gap-2">
                        <Button type="button" onClick={capturePhoto} className="flex-1 h-14 rounded-xl bg-accent font-black text-xs uppercase tracking-widest">Capturar Foto</Button>
                        <Button type="button" variant="outline" onClick={() => setShowCamera(false)} className="rounded-xl h-14 text-xs font-bold">Cancelar</Button>
                      </div>
                    </div>
                  ) : imagePreviews.length < MAX_IMAGES && (
                    <div className="flex flex-col items-center justify-center border-4 border-dashed border-slate-100 rounded-[2rem] p-6 bg-slate-50/50 min-h-[150px] relative overflow-hidden text-center">
                      <div className="space-y-4">
                        <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center mx-auto shadow-sm">
                          <Camera className="h-6 w-6 text-slate-300" />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3">
                          <Button type="button" onClick={() => setShowCamera(true)} className="rounded-xl h-12 px-6 bg-primary hover:bg-primary/90 font-black gap-2 text-xs uppercase tracking-widest">
                            <Camera className="h-4 w-4" /> Câmara
                          </Button>
                          <Button type="button" onClick={() => fileInputRef.current?.click()} variant="outline" className="rounded-xl h-12 px-6 border-primary text-primary font-black gap-2 text-xs uppercase tracking-widest">
                            <ImageIcon className="h-4 w-4" /> Galeria
                          </Button>
                        </div>
                      </div>
                      <input type="file" accept="image/*" multiple className="hidden" ref={fileInputRef} onChange={handleFileChange} />
                    </div>
                  )}
                </div>

                {hasCameraPermission === false && showCamera && (
                  <Alert variant="destructive" className="mt-4 rounded-xl">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>Por favor, permita o acesso à câmara para tirar fotos do imóvel.</AlertDescription>
                  </Alert>
                )}
                <canvas ref={canvasRef} className="hidden" />
              </CardContent>
            </Card>

            {/* Restante do Formulário... */}
            <Card className="rounded-[2rem] border-none shadow-xl bg-white p-6 md:p-8 space-y-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400 ml-1">O que está a vender?</Label>
                    <Select value={formData.propertyType} onValueChange={(v: any) => setFormData(p => ({...p, propertyType: v}))}>
                      <SelectTrigger className="h-14 rounded-2xl bg-slate-50 border-none shadow-inner font-bold text-sm">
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
                    <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400 ml-1">Título do Anúncio</Label>
                    <Input placeholder="Ex: Terreno V4 no Benfica" required className="h-14 rounded-2xl bg-slate-50 border-none shadow-inner text-sm font-bold" value={formData.title} onChange={e => setFormData(p => ({...p, title: e.target.value}))} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400 ml-1">Localização (Bairro/Cidade)</Label>
                    <Input placeholder="Ex: Zango 3, Luanda" required className="h-14 rounded-2xl bg-slate-50 border-none shadow-inner text-sm font-bold" value={formData.location} onChange={e => setFormData(p => ({...p, location: e.target.value}))} />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400 ml-1">Tamanho em m²</Label>
                    <Input placeholder="Ex: 600" type="number" required className="h-14 rounded-2xl bg-slate-50 border-none shadow-inner text-sm font-bold" value={formData.size} onChange={e => setFormData(p => ({...p, size: e.target.value}))} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400 ml-1">Condição Atual</Label>
                  <Input placeholder="Ex: Vedado com muros, com telhado, etc." required className="h-14 rounded-2xl bg-slate-50 border-none shadow-inner text-sm font-bold" value={formData.currentCondition} onChange={e => setFormData(p => ({...p, currentCondition: e.target.value}))} />
                </div>

                <div className="space-y-2">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-1">
                    <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400 ml-1">Descrição Detalhada</Label>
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
                  <Textarea 
                    placeholder="Conte mais sobre o imóvel..." 
                    className="min-h-[150px] rounded-2xl bg-slate-50 border-none shadow-inner resize-none p-4 text-sm font-bold" 
                    value={formData.description} 
                    onChange={e => setFormData(p => ({...p, description: e.target.value}))} 
                  />
                </div>
              </div>
            </Card>

            <Card className="rounded-[2rem] border-none shadow-xl bg-white p-6 md:p-8 space-y-8">
              <div className="space-y-6">
                <Label className="text-xl font-black font-headline text-primary uppercase tracking-tighter block">Finanças e Taxas</Label>
                
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400 ml-1">Valor pretendido (AOA)</Label>
                  <Input 
                    type="number" 
                    placeholder="Ex: 5.000.000" 
                    required 
                    className="h-16 text-2xl font-black rounded-2xl bg-slate-50 border-none shadow-inner text-primary" 
                    value={formData.price} 
                    onChange={e => setFormData(p => ({...p, price: e.target.value}))} 
                  />
                </div>

                <div className="flex items-center justify-between p-5 md:p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 group gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center shadow-sm shrink-0">
                      <MessageSquare className="h-5 w-5 text-primary" />
                    </div>
                    <div className="space-y-0.5">
                      <Label htmlFor="negotiable" className="font-black text-xs uppercase cursor-pointer">Permitir Negociação</Label>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Ativar contrapropostas</p>
                    </div>
                  </div>
                  <Switch 
                    id="negotiable" 
                    checked={formData.allowNegotiation} 
                    onCheckedChange={(checked) => setFormData(p => ({...p, allowNegotiation: checked}))}
                  />
                </div>

                <div className="space-y-4 pt-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400 ml-1">Comissão LarAngola (10%)</Label>
                  <RadioGroup value={formData.commissionStrategy} onValueChange={(v: any) => setFormData(p => ({...p, commissionStrategy: v}))} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Label htmlFor="s1" className="flex flex-col gap-2 p-5 rounded-2xl border-2 border-slate-100 cursor-pointer hover:bg-slate-50 transition-all [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/5">
                      <RadioGroupItem value="add_to_buyer" id="s1" className="sr-only" />
                      <span className="font-black text-xs uppercase">Somar ao Preço</span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Comprador paga taxa</span>
                    </Label>
                    <Label htmlFor="s2" className="flex flex-col gap-2 p-5 rounded-2xl border-2 border-slate-100 cursor-pointer hover:bg-slate-50 transition-all [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/5">
                      <RadioGroupItem value="absorb_by_seller" id="s2" className="sr-only" />
                      <span className="font-black text-xs uppercase">Deduzir do Lucro</span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Vendedor paga taxa</span>
                    </Label>
                  </RadioGroup>
                </div>

                <div className="bg-primary/5 border border-primary/10 rounded-[2rem] p-6 md:p-8 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest">Preço de Venda</p>
                      <p className="text-xl font-black text-primary break-all">
                        {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(priceCalculations.finalPrice)}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest">Valor a Receber</p>
                      <p className="text-xl font-black text-emerald-600 break-all">
                        {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(priceCalculations.sellerReceives)}
                      </p>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-primary/10 flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Suporte da Taxa:</span>
                    <Badge variant="outline" className="text-[10px] font-black uppercase border-primary text-primary px-3 py-1">{priceCalculations.commissionPaidBy}</Badge>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="rounded-[2rem] border-none shadow-xl bg-white p-6 md:p-8 space-y-6">
              <div className="space-y-6">
                <Label className="text-xl font-black font-headline text-primary uppercase tracking-tighter">Modalidade de Pagamento</Label>
                
                <RadioGroup value={formData.paymentOptions} onValueChange={(v: any) => setFormData(p => ({...p, paymentOptions: v}))} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Label htmlFor="p1" className="flex items-center justify-center h-14 rounded-2xl border-2 border-slate-100 cursor-pointer font-black text-xs uppercase transition-all [&:has([data-state=checked])]:border-accent [&:has([data-state=checked])]:bg-accent/5">
                    <RadioGroupItem value="vista" id="p1" className="sr-only" />
                    Pronto Pagamento
                  </Label>
                  <Label htmlFor="p2" className="flex items-center justify-center h-14 rounded-2xl border-2 border-slate-100 cursor-pointer font-black text-xs uppercase transition-all [&:has([data-state=checked])]:border-accent [&:has([data-state=checked])]:bg-accent/5">
                    <RadioGroupItem value="parcelado" id="p2" className="sr-only" />
                    Parcelamento
                  </Label>
                </RadioGroup>

                {formData.paymentOptions === 'parcelado' && (
                  <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-6 animate-in fade-in slide-in-from-top-2">
                    <div className="space-y-2">
                      <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400 ml-1">Entrada Mínima (AOA)</Label>
                      <Input 
                        type="number" 
                        placeholder="Ex: 1.500.000" 
                        className="h-14 rounded-2xl bg-slate-50 border-none shadow-inner font-bold text-sm" 
                        value={formData.minDownPaymentValue} 
                        onChange={e => setFormData(p => ({...p, minDownPaymentValue: e.target.value}))} 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400 ml-1">Prazo Máximo</Label>
                      <Select value={formData.maxDuration.toString()} onValueChange={(v) => setFormData(p => ({...p, maxDuration: parseInt(v)}))}>
                        <SelectTrigger className="h-14 rounded-2xl bg-slate-50 border-none shadow-inner font-bold text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {[3, 6, 12, 24, 36, 48, 60].map(m => (
                            <SelectItem key={m} value={m.toString()}>{m} Meses</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            <Button type="submit" disabled={isSubmitting} className="w-full h-16 md:h-20 text-xl md:text-2xl font-black uppercase rounded-[2rem] shadow-2xl bg-primary shadow-primary/20 tracking-tighter transition-all active:scale-95">
              {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : <><CheckCircle2 className="mr-3 h-6 w-6 md:h-8 md:w-8" /> Publicar Anúncio</>}
            </Button>
          </form>
        </div>
      </main>

      {/* Visualizador de Ecrã Total */}
      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-[95vw] h-[90vh] p-0 border-none bg-black/90 flex items-center justify-center">
          {selectedImage && (
            <div className="relative w-full h-full flex items-center justify-center">
              <img src={selectedImage} className="max-w-full max-h-full object-contain" alt="Full Screen View" />
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-4 right-4 text-white hover:bg-white/20 rounded-full"
                onClick={() => setSelectedImage(null)}
              >
                <X className="h-6 w-6" />
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
