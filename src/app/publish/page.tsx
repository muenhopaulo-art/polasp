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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { MapPin, Building2, LandPlot, Banknote, Image as ImageIcon, Sparkles, Info, CheckCircle2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

const APP_FEE_PERCENTAGE = 10;

export default function PublishPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    propertyType: 'terreno' as 'terreno' | 'casa inacabada',
    location: '',
    price: '', // Este será o Preço Base do vendedor
    commissionStrategy: 'add_to_buyer' as 'add_to_buyer' | 'absorb_by_seller',
    size: '',
    currentCondition: '',
    paymentOptions: 'parcelado',
    minDownPayment: 30,
    maxDuration: 12,
    amenities: [] as string[],
    usp: [] as string[]
  });

  const basePrice = Number(formData.price) || 0;
  const commissionValue = (basePrice * APP_FEE_PERCENTAGE) / 100;

  const priceCalculations = useMemo(() => {
    if (formData.commissionStrategy === 'add_to_buyer') {
      return {
        finalPrice: basePrice + commissionValue,
        sellerReceives: basePrice,
        feeDescription: `A taxa de ${APP_FEE_PERCENTAGE}% será adicionada ao valor que o comprador paga.`
      };
    } else {
      return {
        finalPrice: basePrice,
        sellerReceives: basePrice - commissionValue,
        feeDescription: `A taxa de ${APP_FEE_PERCENTAGE}% será deduzida do valor que você recebe.`
      };
    }
  }, [basePrice, formData.commissionStrategy, commissionValue]);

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

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      <Navbar />
      
      <main className="container px-4 mx-auto pt-10">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold font-headline text-primary">Publicar Novo Imóvel</h1>
            <p className="text-muted-foreground">Preencha os detalhes e encontre o comprador ideal em minutos.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <Card className="border-muted shadow-sm overflow-hidden">
              <CardHeader className="bg-primary/5 border-b">
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                  <Building2 className="h-5 w-5 text-primary" />
                  Informações Básicas
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 md:p-8 space-y-6">
                <div className="space-y-4">
                  <Label>Tipo de Propriedade</Label>
                  <RadioGroup 
                    defaultValue="terreno" 
                    onValueChange={(v) => setFormData(prev => ({ ...prev, propertyType: v as any }))}
                    className="flex gap-6"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="terreno" id="terreno" />
                      <Label htmlFor="terreno" className="flex items-center gap-1 cursor-pointer">
                        <LandPlot className="h-4 w-4" /> Terreno
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="casa inacabada" id="casa" />
                      <Label htmlFor="casa" className="flex items-center gap-1 cursor-pointer">
                        <Building2 className="h-4 w-4" /> Casa Inacabada
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Título do Anúncio</Label>
                    <Input 
                      id="title" 
                      placeholder="Ex: Lote Premium em Talatona" 
                      required 
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Localização (Bairro, Cidade)</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-accent" />
                      <Input 
                        id="location" 
                        className="pl-10" 
                        placeholder="Ex: Viana, Luanda" 
                        required 
                        onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="size">Tamanho (m²)</Label>
                    <Input 
                      id="size" 
                      type="number" 
                      placeholder="0" 
                      required 
                      onChange={(e) => setFormData(prev => ({ ...prev, size: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="condition">Condição Atual</Label>
                    <Input 
                      id="condition" 
                      placeholder="Ex: Vedado, Com alicerces" 
                      required 
                      onChange={(e) => setFormData(prev => ({ ...prev, currentCondition: e.target.value }))}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Configuração de Preço e Comissão */}
            <Card className="border-primary/20 shadow-sm overflow-hidden border-2">
              <CardHeader className="bg-primary/5 border-b">
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl text-primary">
                  <Banknote className="h-5 w-5" />
                  Preço e Comissão do App
                </CardTitle>
                <CardDescription>Defina como a taxa de intermediação será aplicada.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 md:p-8 space-y-8">
                <div className="space-y-4">
                  <Label htmlFor="price" className="text-base">Valor do Imóvel (Preço Base)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 font-bold text-muted-foreground">AOA</span>
                    <Input 
                      id="price" 
                      type="number" 
                      className="pl-14 h-12 text-lg font-bold"
                      placeholder="0" 
                      required 
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Este é o valor que você considera o preço de venda do seu imóvel.</p>
                </div>

                <div className="space-y-4">
                  <Label className="text-base">Estratégia de Comissão</Label>
                  <RadioGroup 
                    value={formData.commissionStrategy}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, commissionStrategy: v as any }))}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  >
                    <div className={`relative flex items-start gap-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${formData.commissionStrategy === 'add_to_buyer' ? 'border-primary bg-primary/5' : 'border-muted hover:border-primary/30'}`} onClick={() => setFormData(prev => ({ ...prev, commissionStrategy: 'add_to_buyer' }))}>
                      <RadioGroupItem value="add_to_buyer" id="add_to_buyer" className="mt-1" />
                      <div>
                        <Label htmlFor="add_to_buyer" className="font-bold cursor-pointer">Adicionar ao comprador</Label>
                        <p className="text-xs text-muted-foreground mt-1">O comprador paga a taxa. Você recebe o valor integral.</p>
                      </div>
                      {formData.commissionStrategy === 'add_to_buyer' && <CheckCircle2 className="absolute top-2 right-2 h-4 w-4 text-primary" />}
                    </div>

                    <div className={`relative flex items-start gap-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${formData.commissionStrategy === 'absorb_by_seller' ? 'border-accent bg-accent/5' : 'border-muted hover:border-accent/30'}`} onClick={() => setFormData(prev => ({ ...prev, commissionStrategy: 'absorb_by_seller' }))}>
                      <RadioGroupItem value="absorb_by_seller" id="absorb_by_seller" className="mt-1" />
                      <div>
                        <Label htmlFor="absorb_by_seller" className="font-bold cursor-pointer">Deduzir do meu valor</Label>
                        <p className="text-xs text-muted-foreground mt-1">Você absorve a taxa. Preço mais atrativo para o comprador.</p>
                      </div>
                      {formData.commissionStrategy === 'absorb_by_seller' && <CheckCircle2 className="absolute top-2 right-2 h-4 w-4 text-accent" />}
                    </div>
                  </RadioGroup>
                </div>

                <div className="bg-muted/30 p-6 rounded-2xl border space-y-4">
                  <h4 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Resumo Financeiro</h4>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Valor Base do Imóvel:</span>
                      <span className="font-medium">{formatCurrency(basePrice)}</span>
                    </div>
                    <div className="flex justify-between items-center text-primary">
                      <span className="text-sm flex items-center gap-1">
                        Taxa do App ({APP_FEE_PERCENTAGE}%):
                        <Info className="h-3 w-3" />
                      </span>
                      <span className="font-medium">
                        {formData.commissionStrategy === 'add_to_buyer' ? '+' : '-'} {formatCurrency(commissionValue)}
                      </span>
                    </div>
                    
                    <Separator />
                    
                    <div className="flex justify-between items-center pt-2">
                      <div className="space-y-0.5">
                        <span className="font-bold text-lg">Preço Final (Comprador)</span>
                        <p className="text-[10px] text-muted-foreground uppercase">Valor visível no app</p>
                      </div>
                      <span className="text-2xl font-bold text-primary">{formatCurrency(priceCalculations.finalPrice)}</span>
                    </div>

                    <div className="flex justify-between items-center pt-2 bg-white/50 p-3 rounded-lg border border-dashed">
                      <div className="space-y-0.5">
                        <span className="font-bold text-sm">Você Receberá</span>
                        <p className="text-[10px] text-muted-foreground uppercase">Após venda concluída</p>
                      </div>
                      <span className="text-xl font-bold text-green-600">{formatCurrency(priceCalculations.sellerReceives)}</span>
                    </div>
                  </div>

                  <Alert variant={formData.commissionStrategy === 'absorb_by_seller' ? 'destructive' : 'default'} className="mt-4 border-primary/20 bg-primary/5">
                    <Info className="h-4 w-4" />
                    <AlertTitle className="text-xs font-bold uppercase">Transparência LarAngola</AlertTitle>
                    <AlertDescription className="text-xs">
                      {priceCalculations.feeDescription} O valor final de {formatCurrency(priceCalculations.finalPrice)} será usado para o cálculo de parcelamento.
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>

            <Card className="border-muted shadow-sm overflow-hidden">
              <CardHeader className="bg-accent/5 border-b">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-lg md:text-xl">
                    <Sparkles className="h-5 w-5 text-accent" />
                    Descrição e Detalhes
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
              <CardContent className="p-6 md:p-8 space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="desc">Descrição Detalhada</Label>
                  <Textarea 
                    id="desc" 
                    className="min-h-[200px]" 
                    placeholder="Descreva os benefícios e detalhes do seu imóvel..."
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>

                <div className="space-y-4">
                  <Label>Fotos do Imóvel</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="aspect-square border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-muted-foreground hover:bg-muted/50 cursor-pointer">
                      <ImageIcon className="h-8 w-8 mb-2" />
                      <span className="text-[10px] text-center px-2">Adicionar Foto Principal</span>
                    </div>
                    <div className="aspect-square border rounded-xl flex items-center justify-center bg-muted/20">
                      <PlusCircle className="h-6 w-6 text-muted-foreground" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-muted shadow-sm overflow-hidden">
              <CardHeader className="bg-primary/5 border-b">
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl text-primary">
                  <Banknote className="h-5 w-5" />
                  Opções de Pagamento Parcelado
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 md:p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <Label>Modalidade de Pagamento</Label>
                    <RadioGroup 
                      defaultValue="parcelado"
                      onValueChange={(v) => setFormData(prev => ({ ...prev, paymentOptions: v }))}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="vista" id="vista" />
                        <Label htmlFor="vista" className="cursor-pointer">Apenas Pagamento Integral (À Vista)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="parcelado" id="parcelado" />
                        <Label htmlFor="parcelado" className="cursor-pointer">Permitir Parcelamento</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {formData.paymentOptions === 'parcelado' && (
                    <div className="space-y-6 animate-in slide-in-from-right duration-300">
                      <div className="space-y-2">
                        <Label>Entrada Mínima (%)</Label>
                        <Input 
                          type="number" 
                          defaultValue={30} 
                          min={10} 
                          max={100}
                          onChange={(e) => setFormData(prev => ({ ...prev, minDownPayment: Number(e.target.value) }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Prazo Máximo de Parcelamento</Label>
                        <select 
                          className="w-full border rounded-md h-10 px-3 bg-background"
                          value={formData.maxDuration}
                          onChange={(e) => setFormData(prev => ({ ...prev, maxDuration: Number(e.target.value) }))}
                        >
                          <option value="3">3 Meses</option>
                          <option value="6">6 Meses</option>
                          <option value="12">12 Meses (1 Ano)</option>
                          <option value="24">24 Meses (2 Anos)</option>
                          <option value="36">36 Meses (3 Anos)</option>
                          <option value="48">48 Meses (4 Anos)</option>
                          <option value="60">60 Meses (5 Anos)</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col-reverse md:flex-row justify-end gap-4">
              <Button variant="outline" size="lg" type="button" className="w-full md:w-auto" onClick={() => router.back()}>Cancelar</Button>
              <Button type="submit" size="lg" className="w-full md:w-auto bg-accent hover:bg-accent/90 px-10 font-bold">Publicar Agora</Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

import { PlusCircle } from 'lucide-react';
