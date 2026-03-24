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
import { MapPin, Building2, LandPlot, Banknote, Sparkles, CheckCircle2, MessageCircle, Home } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

const APP_FEE_PERCENTAGE = 10;

export default function PublishPage() {
  const router = useRouter();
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
    minDownPayment: 30, // Porcentagem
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
        minEntryValue: (finalPrice * formData.minDownPayment) / 100,
      };
    } else {
      const finalPrice = basePrice;
      return {
        finalPrice,
        sellerReceives: basePrice - commissionValue,
        minEntryValue: (finalPrice * formData.minDownPayment) / 100,
      };
    }
  }, [basePrice, formData.commissionStrategy, commissionValue, formData.minDownPayment]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
      maximumFractionDigits: 0
    }).format(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Anúncio publicado!",
      description: "Seu imóvel agora está visível para milhares de compradores.",
    });
    router.push('/');
  };

  const handleAIUpdate = (desc: string) => {
    setFormData(prev => ({ ...prev, description: desc }));
  };

  const handleStrategyChange = (strategy: string) => {
    setFormData(prev => ({ ...prev, commissionStrategy: strategy as any }));
  };

  return (
    <div className="min-h-screen bg-muted/30 pb-24">
      <Navbar />
      
      <main className="container px-4 mx-auto pt-10">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold font-headline text-primary">Publicar Novo Imóvel</h1>
            <p className="text-muted-foreground">O vendedor é quem dita as regras do negócio.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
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
                    <Input id="title" placeholder="Ex: Casa Pronta a Morar no Talatona" required className="h-11" onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Localização</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-accent" />
                      <Input id="location" className="pl-10 h-11" placeholder="Ex: Talatona, Luanda" required onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))} />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="size">Tamanho (m²)</Label>
                    <Input id="size" type="number" placeholder="0" required className="h-11" onChange={(e) => setFormData(prev => ({ ...prev, size: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="condition">Condição Atual</Label>
                    <Input id="condition" placeholder="Ex: Pronta a morar, Nova, Usada" required className="h-11" onChange={(e) => setFormData(prev => ({ ...prev, currentCondition: e.target.value }))} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Estratégia de Preço */}
            <Card className="border-primary/20 shadow-lg overflow-hidden border-2">
              <CardHeader className="bg-primary/5 border-b">
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl text-primary">
                  <Banknote className="h-5 w-5" />
                  Preço e Estratégia
                </CardTitle>
                <CardDescription>Defina o valor e como a taxa do app será aplicada.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 md:p-8 space-y-8">
                <div className="space-y-4">
                  <Label htmlFor="price" className="text-base font-bold">Valor do Imóvel (Preço Base)</Label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 font-bold text-muted-foreground">AOA</span>
                    <Input id="price" type="number" className="pl-16 h-14 text-xl font-bold bg-muted/20 border-none shadow-inner" placeholder="0" required value={formData.price} onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))} />
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-base font-bold">Quem paga a comissão de 10%?</Label>
                  <RadioGroup value={formData.commissionStrategy} onValueChange={handleStrategyChange} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Label htmlFor="add_to_buyer" className={`relative flex items-start gap-3 p-5 rounded-2xl border-2 transition-all cursor-pointer ${formData.commissionStrategy === 'add_to_buyer' ? 'border-primary bg-primary/5' : 'border-muted bg-white hover:border-primary/30'}`}>
                      <RadioGroupItem value="add_to_buyer" id="add_to_buyer" className="mt-1" />
                      <div className="space-y-1">
                        <span className="font-bold text-base block">O Comprador</span>
                        <p className="text-xs text-muted-foreground leading-relaxed font-normal">A taxa é somada ao seu preço. Você recebe o valor integral.</p>
                      </div>
                      {formData.commissionStrategy === 'add_to_buyer' && <CheckCircle2 className="absolute top-3 right-3 h-5 w-5 text-primary pointer-events-none" />}
                    </Label>

                    <Label htmlFor="absorb_by_seller" className={`relative flex items-start gap-3 p-5 rounded-2xl border-2 transition-all cursor-pointer ${formData.commissionStrategy === 'absorb_by_seller' ? 'border-accent bg-accent/5' : 'border-muted bg-white hover:border-accent/30'}`}>
                      <RadioGroupItem value="absorb_by_seller" id="absorb_by_seller" className="mt-1" />
                      <div className="space-y-1">
                        <span className="font-bold text-base block">Eu (Vendedor)</span>
                        <p className="text-xs text-muted-foreground leading-relaxed font-normal">A taxa é descontada do seu valor. Preço final mais atrativo.</p>
                      </div>
                      {formData.commissionStrategy === 'absorb_by_seller' && <CheckCircle2 className="absolute top-3 right-3 h-5 w-5 text-accent pointer-events-none" />}
                    </Label>
                  </RadioGroup>
                </div>

                <div className="bg-muted/30 p-6 rounded-3xl border-2 border-dashed border-muted-foreground/20 space-y-4">
                  <h4 className="font-bold text-xs uppercase tracking-widest text-muted-foreground text-center">Resumo Financeiro</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white p-4 rounded-2xl border shadow-sm space-y-1">
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Preço no Anúncio</span>
                      <p className="text-xl font-black text-primary">{formatCurrency(priceCalculations.finalPrice)}</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-2xl border border-green-200 shadow-sm space-y-1">
                      <span className="text-[10px] text-green-600 uppercase font-bold">Você Receberá</span>
                      <p className="text-xl font-black text-green-600">{formatCurrency(priceCalculations.sellerReceives)}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-6 bg-accent/5 rounded-2xl border border-accent/20">
                  <div className="space-y-1">
                    <Label className="text-base font-bold flex items-center gap-2">
                      <MessageCircle className="h-4 w-4 text-accent" />
                      Permitir Negociação
                    </Label>
                    <p className="text-xs text-muted-foreground">Aceita receber contrapropostas dos clientes?</p>
                  </div>
                  <Switch checked={formData.allowNegotiation} onCheckedChange={(checked) => setFormData(prev => ({ ...prev, allowNegotiation: checked }))} />
                </div>
              </CardContent>
            </Card>

            {/* Pagamento */}
            <Card className="border-muted shadow-sm overflow-hidden">
              <CardHeader className="bg-primary/5 border-b">
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl text-primary">
                  <Banknote className="h-5 w-5" />
                  Pagamento e Entrada (Mínimo obrigatório)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 md:p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-5">
                    <Label className="font-bold text-sm uppercase text-muted-foreground">Forma de Pagamento</Label>
                    <RadioGroup value={formData.paymentOptions} onValueChange={(v) => setFormData(prev => ({ ...prev, paymentOptions: v }))} className="space-y-3">
                      <div className="flex items-center space-x-3 p-3 rounded-xl border hover:bg-muted/20 transition-colors cursor-pointer">
                        <RadioGroupItem value="vista" id="pay-vista" />
                        <Label htmlFor="pay-vista" className="cursor-pointer font-medium">Pagamento Total À Vista</Label>
                      </div>
                      <div className="flex items-center space-x-3 p-3 rounded-xl border border-primary/20 bg-primary/5 cursor-pointer">
                        <RadioGroupItem value="parcelado" id="pay-parcelado" />
                        <Label htmlFor="pay-parcelado" className="cursor-pointer font-bold text-primary">Aceitar Parcelamento</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {formData.paymentOptions === 'parcelado' && (
                    <div className="space-y-6 p-6 bg-primary/5 rounded-2xl border border-primary/10">
                      <div className="space-y-2">
                        <div className="flex justify-between items-end mb-1">
                          <Label className="font-bold text-xs uppercase text-primary">Entrada Mínima (%)</Label>
                          <span className="text-xs font-bold text-primary">{formatCurrency(priceCalculations.minEntryValue)}</span>
                        </div>
                        <Input type="number" value={formData.minDownPayment} min={10} max={90} className="h-11 font-bold" onChange={(e) => setFormData(prev => ({ ...prev, minDownPayment: Number(e.target.value) }))} />
                        <p className="text-[10px] text-muted-foreground italic">O cliente não poderá simular entrada menor que {formData.minDownPayment}%.</p>
                      </div>
                      <div className="space-y-2">
                        <Label className="font-bold text-xs uppercase text-primary">Prazo Máximo (Meses)</Label>
                        <select className="w-full border rounded-xl h-11 px-3 bg-white font-bold" value={formData.maxDuration} onChange={(e) => setFormData(prev => ({ ...prev, maxDuration: Number(e.target.value) }))}>
                          <option value="3">3 Meses</option>
                          <option value="6">6 Meses</option>
                          <option value="12">12 Meses</option>
                          <option value="24">24 Meses</option>
                          <option value="36">36 Meses</option>
                          <option value="48">48 Meses</option>
                          <option value="60">60 Meses (5 Anos)</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* IA */}
            <Card className="border-muted shadow-sm overflow-hidden">
              <CardHeader className="bg-accent/5 border-b">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-lg md:text-xl text-accent">
                    <Sparkles className="h-5 w-5" />
                    Descrição com IA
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
                <Textarea className="min-h-[200px] bg-muted/10" placeholder="A IA vai preencher aqui, ou escreva você mesmo..." value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} />
              </CardContent>
            </Card>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-4">
              <Button variant="ghost" size="lg" className="h-14 rounded-2xl font-bold" onClick={() => router.back()}>Cancelar</Button>
              <Button type="submit" size="lg" className="h-14 bg-primary hover:bg-primary/90 px-12 rounded-2xl font-black text-lg">Publicar Imóvel</Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
