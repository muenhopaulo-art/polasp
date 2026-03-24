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
import { MapPin, Building2, LandPlot, Banknote, Image as ImageIcon, Sparkles, Info, CheckCircle2, PlusCircle } from 'lucide-react';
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

  const handleStrategyChange = (strategy: 'add_to_buyer' | 'absorb_by_seller') => {
    setFormData(prev => ({ ...prev, commissionStrategy: strategy }));
  };

  return (
    <div className="min-h-screen bg-muted/30 pb-24">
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
                    className="flex flex-col sm:flex-row gap-4 sm:gap-8"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="terreno" id="terreno" />
                      <Label htmlFor="terreno" className="flex items-center gap-2 cursor-pointer font-medium">
                        <LandPlot className="h-4 w-4 text-primary" /> Terreno
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="casa inacabada" id="casa" />
                      <Label htmlFor="casa" className="flex items-center gap-2 cursor-pointer font-medium">
                        <Building2 className="h-4 w-4 text-primary" /> Casa Inacabada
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
                      className="h-11"
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Localização (Bairro, Cidade)</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-accent" />
                      <Input 
                        id="location" 
                        className="pl-10 h-11" 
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
                      className="h-11"
                      onChange={(e) => setFormData(prev => ({ ...prev, size: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="condition">Condição Atual</Label>
                    <Input 
                      id="condition" 
                      placeholder="Ex: Vedado, Com alicerces" 
                      required 
                      className="h-11"
                      onChange={(e) => setFormData(prev => ({ ...prev, currentCondition: e.target.value }))}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Configuração de Preço e Comissão */}
            <Card className="border-primary/20 shadow-lg overflow-hidden border-2">
              <CardHeader className="bg-primary/5 border-b">
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl text-primary">
                  <Banknote className="h-5 w-5" />
                  Preço e Comissão do App
                </CardTitle>
                <CardDescription>Defina como a taxa de intermediação será aplicada. Você pode alterar entre as opções para comparar.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 md:p-8 space-y-8">
                <div className="space-y-4">
                  <Label htmlFor="price" className="text-base font-bold">Valor do Imóvel (Preço Base)</Label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 font-bold text-muted-foreground">AOA</span>
                    <Input 
                      id="price" 
                      type="number" 
                      className="pl-16 h-14 text-xl font-bold bg-muted/20 border-none shadow-inner"
                      placeholder="0" 
                      required 
                      value={formData.price}
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Este é o valor que você deseja receber pela venda da sua propriedade.</p>
                </div>

                <div className="space-y-4">
                  <Label className="text-base font-bold">Estratégia de Comissão</Label>
                  <RadioGroup 
                    value={formData.commissionStrategy}
                    onValueChange={(v) => handleStrategyChange(v as any)}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  >
                    <div 
                      className={`relative flex items-start gap-3 p-5 rounded-2xl border-2 transition-all cursor-pointer ${formData.commissionStrategy === 'add_to_buyer' ? 'border-primary bg-primary/5' : 'border-muted bg-white hover:border-primary/30'}`} 
                      onClick={() => handleStrategyChange('add_to_buyer')}
                    >
                      <RadioGroupItem value="add_to_buyer" id="add_to_buyer" className="mt-1" />
                      <div className="space-y-1">
                        <Label htmlFor="add_to_buyer" className="font-bold cursor-pointer text-base">Adicionar ao comprador</Label>
                        <p className="text-xs text-muted-foreground leading-relaxed">O comprador paga a taxa. Você recebe o valor integral definido no preço base.</p>
                      </div>
                      {formData.commissionStrategy === 'add_to_buyer' && <CheckCircle2 className="absolute top-3 right-3 h-5 w-5 text-primary" />}
                    </div>

                    <div 
                      className={`relative flex items-start gap-3 p-5 rounded-2xl border-2 transition-all cursor-pointer ${formData.commissionStrategy === 'absorb_by_seller' ? 'border-accent bg-accent/5' : 'border-muted bg-white hover:border-accent/30'}`} 
                      onClick={() => handleStrategyChange('absorb_by_seller')}
                    >
                      <RadioGroupItem value="absorb_by_seller" id="absorb_by_seller" className="mt-1" />
                      <div className="space-y-1">
                        <Label htmlFor="absorb_by_seller" className="font-bold cursor-pointer text-base">Deduzir do meu valor</Label>
                        <p className="text-xs text-muted-foreground leading-relaxed">Você absorve a taxa. O preço final é mais baixo, atraindo mais compradores.</p>
                      </div>
                      {formData.commissionStrategy === 'absorb_by_seller' && <CheckCircle2 className="absolute top-3 right-3 h-5 w-5 text-accent" />}
                    </div>
                  </RadioGroup>
                </div>

                <div className="bg-muted/30 p-6 md:p-8 rounded-3xl border-2 border-dashed border-muted-foreground/20 space-y-6">
                  <h4 className="font-bold text-sm uppercase tracking-[0.2em] text-muted-foreground text-center">Resumo Financeiro</h4>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-center px-2">
                      <span className="text-sm text-muted-foreground">Preço Base:</span>
                      <span className="font-bold text-lg">{formatCurrency(basePrice)}</span>
                    </div>
                    <div className={`flex justify-between items-center px-4 py-3 rounded-xl border ${formData.commissionStrategy === 'add_to_buyer' ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-accent/10 border-accent/20 text-accent'}`}>
                      <span className="text-sm font-bold flex items-center gap-1.5">
                        Taxa LarAngola (10%):
                        <Info className="h-4 w-4 opacity-70" />
                      </span>
                      <span className="font-bold">
                        {formData.commissionStrategy === 'add_to_buyer' ? '+' : '-'} {formatCurrency(commissionValue)}
                      </span>
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-4 pt-2">
                      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border shadow-sm">
                        <div className="space-y-0.5">
                          <span className="font-bold text-lg text-primary">Preço Final (App)</span>
                          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Valor que o comprador verá</p>
                        </div>
                        <span className="text-2xl font-black text-primary">{formatCurrency(priceCalculations.finalPrice)}</span>
                      </div>

                      <div className="flex justify-between items-center bg-green-50 p-4 rounded-2xl border border-green-200 shadow-sm">
                        <div className="space-y-0.5">
                          <span className="font-bold text-sm text-green-700">Você Receberá</span>
                          <p className="text-[10px] text-green-600 uppercase font-bold tracking-tighter">Líquido após a venda</p>
                        </div>
                        <span className="text-xl font-black text-green-600">{formatCurrency(priceCalculations.sellerReceives)}</span>
                      </div>
                    </div>
                  </div>

                  <Alert className={`border-none ${formData.commissionStrategy === 'absorb_by_seller' ? 'bg-accent/10 text-accent' : 'bg-primary/10 text-primary'}`}>
                    <Info className="h-4 w-4" />
                    <AlertTitle className="text-xs font-black uppercase tracking-widest mb-1">Transparência Total</AlertTitle>
                    <AlertDescription className="text-xs font-medium leading-relaxed">
                      {priceCalculations.feeDescription} O valor final de <strong>{formatCurrency(priceCalculations.finalPrice)}</strong> será a base para as simulações de parcelamento.
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>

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
              <CardContent className="p-6 md:p-8 space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="desc">Descrição Detalhada</Label>
                  <Textarea 
                    id="desc" 
                    className="min-h-[220px] bg-muted/10 border-muted focus:bg-white transition-colors" 
                    placeholder="Descreva os benefícios, vizinhança e detalhes técnicos do seu imóvel..."
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>

                <div className="space-y-4">
                  <Label className="font-bold">Fotos do Imóvel</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    <div className="aspect-square border-2 border-dashed border-muted-foreground/30 rounded-2xl flex flex-col items-center justify-center text-muted-foreground hover:bg-primary/5 hover:border-primary/50 transition-all cursor-pointer group">
                      <PlusCircle className="h-10 w-10 mb-2 group-hover:scale-110 transition-transform text-primary/50" />
                      <span className="text-[10px] font-bold text-center px-2 uppercase tracking-tight">Foto Principal</span>
                    </div>
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="aspect-square border rounded-2xl flex items-center justify-center bg-muted/10 border-muted">
                        <ImageIcon className="h-8 w-8 text-muted-foreground/30" />
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-muted shadow-sm overflow-hidden">
              <CardHeader className="bg-primary/5 border-b">
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl text-primary">
                  <Banknote className="h-5 w-5" />
                  Pagamento e Prazos
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 md:p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-5">
                    <Label className="font-bold text-sm uppercase text-muted-foreground">Modalidade Permitida</Label>
                    <RadioGroup 
                      value={formData.paymentOptions}
                      onValueChange={(v) => setFormData(prev => ({ ...prev, paymentOptions: v }))}
                      className="space-y-3"
                    >
                      <div className="flex items-center space-x-3 p-3 rounded-xl border hover:bg-muted/20 transition-colors cursor-pointer">
                        <RadioGroupItem value="vista" id="vista" />
                        <Label htmlFor="vista" className="cursor-pointer font-medium">Apenas Pagamento Integral (À Vista)</Label>
                      </div>
                      <div className="flex items-center space-x-3 p-3 rounded-xl border border-primary/20 bg-primary/5 cursor-pointer">
                        <RadioGroupItem value="parcelado" id="parcelado" />
                        <Label htmlFor="parcelado" className="cursor-pointer font-bold text-primary">Permitir Parcelamento</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {formData.paymentOptions === 'parcelado' && (
                    <div className="space-y-6 p-6 bg-primary/5 rounded-2xl border border-primary/10 animate-in zoom-in-95 duration-300">
                      <div className="space-y-2">
                        <Label className="font-bold text-xs uppercase text-primary">Entrada Mínima (%)</Label>
                        <Input 
                          type="number" 
                          value={formData.minDownPayment} 
                          min={10} 
                          max={90}
                          className="h-11 font-bold"
                          onChange={(e) => setFormData(prev => ({ ...prev, minDownPayment: Number(e.target.value) }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="font-bold text-xs uppercase text-primary">Prazo Máximo</Label>
                        <select 
                          className="w-full border rounded-xl h-11 px-3 bg-white font-bold"
                          value={formData.maxDuration}
                          onChange={(e) => setFormData(prev => ({ ...prev, maxDuration: Number(e.target.value) }))}
                        >
                          <option value="3">3 Meses (Mínimo)</option>
                          <option value="6">6 Meses</option>
                          <option value="12">12 Meses (1 Ano)</option>
                          <option value="24">24 Meses (2 Anos)</option>
                          <option value="36">36 Meses (3 Anos)</option>
                          <option value="48">48 Meses (4 Anos)</option>
                          <option value="60">60 Meses (5 Anos - Máximo)</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-4 pt-4">
              <Button 
                variant="ghost" 
                size="lg" 
                type="button" 
                className="w-full sm:w-auto h-14 rounded-2xl font-bold" 
                onClick={() => router.back()}
              >
                Cancelar
              </Button>
              <Button 
                type="submit" 
                size="lg" 
                className="w-full sm:w-auto bg-primary hover:bg-primary/90 px-12 h-14 rounded-2xl font-black shadow-lg shadow-primary/20 text-lg"
              >
                Publicar Agora
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
