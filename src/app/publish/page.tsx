
"use client";

import { useState, useMemo, useRef, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AIPropertyDescriptionGenerator } from '@/components/AIPropertyDescriptionGenerator';
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { MapPin, Building2, LandPlot, Banknote, Sparkles, CheckCircle2, MessageCircle, Home, Loader2, Camera, X, RefreshCcw, Check } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useFirestore, useUser, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';

const APP_FEE_PERCENTAGE = 10;
const MAX_IMAGE_SIZE_BYTES = 500 * 1024;

export default function PublishPage() {
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // Camera States
  const [showCamera, setShowCamera] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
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
    paymentOptions: 'parcelado',
    minDownPaymentValue: '', 
    maxDuration: 12,
    amenities: [] as string[],
    usp: [] as string[]
  });

  const getCameraPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setHasCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Acesso à Câmara Negado',
        description: 'Por favor, ative as permissões da câmara nas definições do seu navegador para usar esta funcionalidade.',
      });
    }
  };

  useEffect(() => {
    if (showCamera) {
      getCameraPermission();
    } else {
      // Stop stream when closing camera
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
    }
  }, [showCamera]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Convert to base64 with some compression
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        setImagePreview(dataUrl);
        setShowCamera(false);
        
        toast({
          title: "Foto Capturada",
          description: "A imagem foi anexada ao seu anúncio.",
        });
      }
    }
  };

  const basePrice = Number(formData.price) || 0;
  const commissionValue = (basePrice * APP_FEE_PERCENTAGE) / 100;

  const priceCalculations = useMemo(() => {
    if (formData.commissionStrategy === 'add_to_buyer') {
      const finalPrice = basePrice + commissionValue;
      return {
        finalPrice,
        sellerReceives: basePrice,
      };
    } else {
      const finalPrice = basePrice;
      return {
        finalPrice,
        sellerReceives: basePrice - commissionValue,
      };
    }
  }, [basePrice, formData.commissionStrategy, commissionValue]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        toast({
          title: "Imagem muito grande",
          description: "Escolha uma imagem com menos de 500KB ou use a câmara do app.",
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
      maximumFractionDigits: 0
    }).format(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ title: "Acesso Negado", variant: "destructive" });
      return;
    }

    if (!imagePreview) {
      toast({
        title: "Foto Obrigatória",
        description: "Adicione uma foto para tornar o seu anúncio mais robusto.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    const propertyData = {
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
      sellerId: user.uid,
      sellerName: user.displayName || 'Vendedor LarAngola',
      sellerPhone: user.phoneNumber || 'N/A',
      allowNegotiation: formData.allowNegotiation,
      paymentTerms: {
        fullPaymentOnly: formData.paymentOptions === 'vista',
        allowInstallments: formData.paymentOptions === 'parcelado',
        minDownPaymentValue: Number(formData.minDownPaymentValue) || priceCalculations.finalPrice,
        maxDurationMonths: formData.maxDuration
      },
      images: [imagePreview],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      addDocumentNonBlocking(collection(db, 'public_imoveis'), propertyData);
      toast({ title: "Anúncio Publicado!" });
      setTimeout(() => router.push('/properties'), 1500);
    } catch (err) {
      setIsSubmitting(false);
      toast({ title: "Erro na Publicação", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-muted/30 pb-24">
      <Navbar />
      
      <main className="container px-4 mx-auto pt-10">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold font-headline text-primary">Publicar Novo Imóvel</h1>
            <p className="text-muted-foreground">Venda o seu terreno ou casa com total confiança.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Foto do Imóvel com Gestão de Permissão */}
            <Card className="border-muted shadow-sm overflow-hidden">
              <CardHeader className="bg-primary/5 border-b">
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl text-primary">
                  <Camera className="h-5 w-5" />
                  Fotos do Imóvel
                </CardTitle>
                <CardDescription>Use a câmara do seu telemóvel para fotos em tempo real.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 md:p-8">
                <div className="flex flex-col items-center justify-center border-2 border-dashed border-muted-foreground/20 rounded-2xl p-6 bg-muted/10">
                  {showCamera ? (
                    <div className="w-full max-w-md space-y-4">
                      <div className="relative rounded-xl overflow-hidden bg-black aspect-video border-4 border-white shadow-2xl">
                        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                        <canvas ref={canvasRef} className="hidden" />
                      </div>
                      
                      {hasCameraPermission === false && (
                        <Alert variant="destructive" className="rounded-xl">
                          <AlertTitle className="flex items-center gap-2 font-bold"><X className="h-4 w-4" /> Permissão Negada</AlertTitle>
                          <AlertDescription className="text-xs">
                            O acesso à câmara foi bloqueado. <button type="button" onClick={getCameraPermission} className="underline font-bold">Clique aqui para tentar ativar novamente</button> ou use o upload de ficheiros.
                          </AlertDescription>
                        </Alert>
                      )}

                      <div className="flex gap-2">
                        <Button type="button" onClick={capturePhoto} disabled={!hasCameraPermission} className="flex-1 bg-green-600 hover:bg-green-700 h-12 rounded-xl gap-2 font-bold">
                          <Check className="h-5 w-5" /> Capturar Foto
                        </Button>
                        <Button type="button" variant="outline" onClick={() => setShowCamera(false)} className="flex-1 h-12 rounded-xl">Cancelar</Button>
                      </div>
                    </div>
                  ) : imagePreview ? (
                    <div className="relative w-full max-w-md aspect-video rounded-xl overflow-hidden shadow-lg border-4 border-white">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <button 
                        type="button" 
                        onClick={() => setImagePreview(null)}
                        className="absolute top-2 right-2 bg-black/60 text-white p-2 rounded-full hover:bg-black/80 transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="text-center space-y-6 py-4">
                      <div className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto text-primary">
                        <Camera className="h-10 w-10" />
                      </div>
                      <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Button type="button" onClick={() => setShowCamera(true)} className="rounded-xl h-12 gap-2 bg-primary font-bold px-6">
                          <Camera className="h-5 w-5" /> Abrir Câmara
                        </Button>
                        <div className="relative">
                          <Input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleImageChange}
                            className="hidden" 
                            id="image-upload"
                          />
                          <Button asChild variant="outline" className="rounded-xl h-12 px-6 border-primary/20 text-primary">
                            <label htmlFor="image-upload" className="cursor-pointer flex items-center gap-2">Escolher da Galeria</label>
                          </Button>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">Formatos suportados: JPG, PNG. Recomendado: Menos de 500KB.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-muted shadow-sm overflow-hidden">
              <CardHeader className="bg-primary/5 border-b">
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl text-primary">
                  <Building2 className="h-5 w-5" />
                  Informações Básicas
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 md:p-8 space-y-6">
                <div className="space-y-4">
                  <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Tipo de Propriedade</Label>
                  <RadioGroup 
                    value={formData.propertyType} 
                    onValueChange={(v) => setFormData(prev => ({ ...prev, propertyType: v as any }))}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-4"
                  >
                    <Label htmlFor="type-terreno" className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.propertyType === 'terreno' ? 'border-primary bg-primary/5' : 'border-muted hover:border-primary/30'}`}>
                      <RadioGroupItem value="terreno" id="type-terreno" className="sr-only" />
                      <LandPlot className={`h-5 w-5 ${formData.propertyType === 'terreno' ? 'text-primary' : 'text-muted-foreground'}`} />
                      <span className="font-bold">Terreno</span>
                    </Label>
                    
                    <Label htmlFor="type-casa-inacabada" className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.propertyType === 'casa inacabada' ? 'border-primary bg-primary/5' : 'border-muted hover:border-primary/30'}`}>
                      <RadioGroupItem value="casa inacabada" id="type-casa-inacabada" className="sr-only" />
                      <Building2 className={`h-5 w-5 ${formData.propertyType === 'casa inacabada' ? 'text-primary' : 'text-muted-foreground'}`} />
                      <span className="font-bold">Casa Inacabada</span>
                    </Label>

                    <Label htmlFor="type-casa-acabada" className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.propertyType === 'casa acabada' ? 'border-primary bg-primary/5' : 'border-muted hover:border-primary/30'}`}>
                      <RadioGroupItem value="casa acabada" id="type-casa-acabada" className="sr-only" />
                      <Home className={`h-5 w-5 ${formData.propertyType === 'casa acabada' ? 'text-primary' : 'text-muted-foreground'}`} />
                      <span className="font-bold">Casa Acabada</span>
                    </Label>
                  </RadioGroup>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Título do Anúncio</Label>
                    <Input id="title" placeholder="Ex: Terreno 20x30 no Zango 0" required className="h-11" value={formData.title} onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Localização</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-accent" />
                      <Input id="location" className="pl-10 h-11" placeholder="Ex: Luanda, Talatona" required value={formData.location} onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))} />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="size">Tamanho (m²)</Label>
                    <Input id="size" type="number" placeholder="0" required className="h-11" value={formData.size} onChange={(e) => setFormData(prev => ({ ...prev, size: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="condition">Condição Atual</Label>
                    <Input id="condition" placeholder="Ex: Vedado, Pronto a Construir" required className="h-11" value={formData.currentCondition} onChange={(e) => setFormData(prev => ({ ...prev, currentCondition: e.target.value }))} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-primary/20 shadow-lg overflow-hidden border-2">
              <CardHeader className="bg-primary/5 border-b">
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl text-primary">
                  <Banknote className="h-5 w-5" />
                  Preço e Estratégia de Venda
                </CardTitle>
                <CardDescription>A taxa de 10% ajuda a manter a plataforma segura.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 md:p-8 space-y-8">
                <div className="space-y-4">
                  <Label htmlFor="price" className="text-base font-bold">Quanto você quer pelo imóvel?</Label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 font-bold text-muted-foreground">AOA</span>
                    <Input id="price" type="number" className="pl-16 h-14 text-xl font-bold bg-muted/20 border-none shadow-inner" placeholder="0" required value={formData.price} onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))} />
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-base font-bold">Quem paga a comissão de 10%?</Label>
                  <RadioGroup value={formData.commissionStrategy} onValueChange={(v) => setFormData(prev => ({ ...prev, commissionStrategy: v as any }))} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Label htmlFor="add_to_buyer" className={`relative flex items-start gap-3 p-5 rounded-2xl border-2 transition-all cursor-pointer ${formData.commissionStrategy === 'add_to_buyer' ? 'border-primary bg-primary/5' : 'border-muted bg-white hover:border-primary/30'}`}>
                      <RadioGroupItem value="add_to_buyer" id="add_to_buyer" className="mt-1" />
                      <div className="space-y-1">
                        <span className="font-bold text-base block">O Comprador</span>
                        <p className="text-xs text-muted-foreground leading-relaxed font-normal">O preço final será {formatCurrency(priceCalculations.finalPrice)}.</p>
                      </div>
                      {formData.commissionStrategy === 'add_to_buyer' && <CheckCircle2 className="absolute top-3 right-3 h-5 w-5 text-primary" />}
                    </Label>

                    <Label htmlFor="absorb_by_seller" className={`relative flex items-start gap-3 p-5 rounded-2xl border-2 transition-all cursor-pointer ${formData.commissionStrategy === 'absorb_by_seller' ? 'border-accent bg-accent/5' : 'border-muted bg-white hover:border-accent/30'}`}>
                      <RadioGroupItem value="absorb_by_seller" id="absorb_by_seller" className="mt-1" />
                      <div className="space-y-1">
                        <span className="font-bold text-base block">Eu (Vendedor)</span>
                        <p className="text-xs text-muted-foreground leading-relaxed font-normal">Você receberá {formatCurrency(priceCalculations.sellerReceives)} limpos.</p>
                      </div>
                      {formData.commissionStrategy === 'absorb_by_seller' && <CheckCircle2 className="absolute top-3 right-3 h-5 w-5 text-accent" />}
                    </Label>
                  </RadioGroup>
                </div>

                <div className="flex items-center justify-between p-6 bg-accent/5 rounded-2xl border border-accent/20">
                  <div className="space-y-1">
                    <Label className="text-base font-bold flex items-center gap-2">
                      <MessageCircle className="h-4 w-4 text-accent" />
                      Permitir Negociação
                    </Label>
                    <p className="text-xs text-muted-foreground">Habilitar botão de contraproposta para clientes?</p>
                  </div>
                  <Switch checked={formData.allowNegotiation} onCheckedChange={(checked) => setFormData(prev => ({ ...prev, allowNegotiation: checked }))} />
                </div>
              </CardContent>
            </Card>

            <Card className="border-muted shadow-sm overflow-hidden">
              <CardHeader className="bg-primary/5 border-b">
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl text-primary">
                  <Banknote className="h-5 w-5" />
                  Forma de Recebimento
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 md:p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-5">
                    <RadioGroup value={formData.paymentOptions} onValueChange={(v) => setFormData(prev => ({ ...prev, paymentOptions: v }))} className="space-y-3">
                      <div className="flex items-center space-x-3 p-3 rounded-xl border hover:bg-muted/20 cursor-pointer">
                        <RadioGroupItem value="vista" id="pay-vista" />
                        <Label htmlFor="pay-vista" className="cursor-pointer font-medium">Apenas à Vista</Label>
                      </div>
                      <div className="flex items-center space-x-3 p-3 rounded-xl border border-primary/20 bg-primary/5 cursor-pointer">
                        <RadioGroupItem value="parcelado" id="pay-parcelado" />
                        <Label htmlFor="pay-parcelado" className="cursor-pointer font-bold text-primary">Aceito Parcelas</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {formData.paymentOptions === 'parcelado' && (
                    <div className="space-y-6 p-6 bg-primary/5 rounded-2xl border border-primary/10">
                      <div className="space-y-2">
                        <Label className="font-bold text-xs uppercase text-primary">Valor da Entrada Mínima (AOA)</Label>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-xs font-bold text-muted-foreground">AOA</span>
                          <Input 
                            type="number" 
                            placeholder="Ex: 500000" 
                            className="h-11 pl-12 font-bold" 
                            value={formData.minDownPaymentValue} 
                            onChange={(e) => setFormData(prev => ({ ...prev, minDownPaymentValue: e.target.value }))} 
                          />
                        </div>
                        <p className="text-[10px] text-muted-foreground">O comprador não poderá simular uma entrada menor que este valor.</p>
                      </div>
                      <div className="space-y-2">
                        <Label className="font-bold text-xs uppercase text-primary">Prazo Máximo (Meses)</Label>
                        <select className="w-full border rounded-xl h-11 px-3 bg-white font-bold" value={formData.maxDuration} onChange={(e) => setFormData(prev => ({ ...prev, maxDuration: Number(e.target.value) }))}>
                          <option value="3">3 Meses</option>
                          <option value="6">6 Meses</option>
                          <option value="12">12 Meses</option>
                          <option value="24">24 Meses</option>
                          <option value="36">3 Anos</option>
                          <option value="60">5 Anos</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-muted shadow-sm overflow-hidden">
              <CardHeader className="bg-accent/5 border-b">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-lg md:text-xl text-accent">
                    <Sparkles className="h-5 w-5" />
                    Descrição Inteligente
                  </div>
                  <AIPropertyDescriptionGenerator 
                    formData={{
                      propertyType: formData.propertyType,
                      location: formData.location,
                      sizeInSquareMeters: Number(formData.size),
                      currentCondition: formData.currentCondition,
                      paymentOptions: formData.paymentOptions,
                      amenities: formData.amenities,
                      uniqueSellingPoints: formData.usp
                    }}
                    onGenerated={(desc) => setFormData(prev => ({ ...prev, description: desc }))}
                  />
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 md:p-8">
                <Textarea className="min-h-[150px] bg-muted/10" placeholder="A IA ajudará a descrever os detalhes do imóvel..." value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} />
              </CardContent>
            </Card>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-4">
              <Button variant="ghost" type="button" size="lg" className="h-14 rounded-2xl font-bold" onClick={() => router.back()}>Cancelar</Button>
              <Button type="submit" size="lg" disabled={isSubmitting} className="h-14 bg-primary hover:bg-primary/90 px-12 rounded-2xl font-black text-lg">
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Publicar Imóvel"}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
