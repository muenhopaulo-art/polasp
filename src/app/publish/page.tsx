
"use client";

import { useState, useMemo } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AIPropertyDescriptionGenerator } from '@/components/AIPropertyDescriptionGenerator';
import { Switch } from "@/components/ui/switch";
import { MapPin, Building2, LandPlot, Banknote, Sparkles, CheckCircle2, MessageCircle, Home, Loader2, Camera, X } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useFirestore, useUser, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';

const APP_FEE_PERCENTAGE = 10;
const MAX_IMAGE_SIZE_BYTES = 500 * 1024; // 500KB para garantir limite do Firestore

export default function PublishPage() {
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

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
          description: "Para garantir a publicação rápida, escolha uma imagem com menos de 500KB.",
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
      toast({
        title: "Acesso Negado",
        description: "Você precisa estar logado para publicar um imóvel.",
        variant: "destructive",
      });
      return;
    }

    if (!imagePreview) {
      toast({
        title: "Foto Obrigatória",
        description: "Por favor, adicione pelo menos uma foto do imóvel.",
        variant: "destructive",
      });
      return;
    }

    const minEntry = Number(formData.minDownPaymentValue);
    if (formData.paymentOptions === 'parcelado' && (minEntry <= 0 || minEntry >= priceCalculations.finalPrice)) {
      toast({
        title: "Valor de Entrada Inválido",
        description: "O valor da entrada deve ser maior que zero e menor que o preço total.",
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
      
      toast({
        title: "Anúncio Publicado!",
        description: "Seu imóvel agora está visível para milhares de compradores.",
      });
      
      setTimeout(() => {
        router.push('/properties');
      }, 1500);
    } catch (err) {
      setIsSubmitting(false);
      toast({
        title: "Erro na Publicação",
        description: "Verifique se a imagem não é muito grande e tente novamente.",
        variant: "destructive"
      });
    }
  };

  const handleAIUpdate = (desc: string) => {
    setFormData(prev => ({ ...prev, description: desc }));
  };

  return (
    <div className="min-h-screen bg-muted/30 pb-24">
      <Navbar />
      
      <main className="container px-4 mx-auto pt-10">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold font-headline text-primary">Publicar Novo Imóvel</h1>
            <p className="text-muted-foreground">Transparência total na venda do seu patrimônio.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Foto do Imóvel */}
            <Card className="border-muted shadow-sm overflow-hidden">
              <CardHeader className="bg-primary/5 border-b">
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl text-primary">
                  <Camera className="h-5 w-5" />
                  Fotos do Imóvel
                </CardTitle>
                <CardDescription>Adicione uma foto nítida. Máximo de 500KB para garantir compatibilidade.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 md:p-8">
                <div className="flex flex-col items-center justify-center border-2 border-dashed border-muted-foreground/20 rounded-2xl p-6 bg-muted/10 hover:bg-muted/20 transition-colors">
                  {imagePreview ? (
                    <div className="relative w-full max-w-md aspect-video rounded-xl overflow-hidden shadow-lg">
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
                    <div className="text-center space-y-4">
                      <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
                        <Camera className="h-8 w-8" />
                      </div>
                      <div className="space-y-1">
                        <p className="font-bold">Clique para selecionar</p>
                        <p className="text-xs text-muted-foreground">JPEG ou PNG (Máx. 500KB)</p>
                      </div>
                      <Input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleImageChange}
                        className="hidden" 
                        id="image-upload"
                      />
                      <Button asChild variant="outline" className="rounded-xl">
                        <label htmlFor="image-upload" className="cursor-pointer">Escolher Foto</label>
                      </Button>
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
                    onGenerated={handleAIUpdate}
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
