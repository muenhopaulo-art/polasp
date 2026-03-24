"use client";

import { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AIPropertyDescriptionGenerator } from '@/components/AIPropertyDescriptionGenerator';
import { MapPin, Building2, LandPlot, Banknote, Image as ImageIcon, Sparkles } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

export default function PublishPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    propertyType: 'terreno' as 'terreno' | 'casa inacabada',
    location: '',
    price: '',
    size: '',
    currentCondition: '',
    paymentOptions: 'parcelado',
    minDownPayment: 30,
    maxDuration: 12,
    amenities: [] as string[],
    usp: [] as string[]
  });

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
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  Informações Básicas
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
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

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="price">Preço Total (AOA)</Label>
                    <Input 
                      id="price" 
                      type="number" 
                      placeholder="0" 
                      required 
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                    />
                  </div>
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

            <Card className="border-muted shadow-sm overflow-hidden">
              <CardHeader className="bg-accent/5 border-b">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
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
              <CardContent className="p-8 space-y-6">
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
                      <span className="text-xs">Adicionar Foto</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-muted shadow-sm overflow-hidden">
              <CardHeader className="bg-primary/5 border-b">
                <CardTitle className="flex items-center gap-2">
                  <Banknote className="h-5 w-5 text-primary" />
                  Opções de Pagamento
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <Label>Modalidade</Label>
                    <RadioGroup 
                      defaultValue="parcelado"
                      onValueChange={(v) => setFormData(prev => ({ ...prev, paymentOptions: v }))}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="vista" id="vista" />
                        <Label htmlFor="vista">Apenas Pagamento Integral (À Vista)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="parcelado" id="parcelado" />
                        <Label htmlFor="parcelado">Permitir Parcelamento</Label>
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

            <div className="flex justify-end gap-4">
              <Button variant="outline" size="lg" type="button" onClick={() => router.back()}>Cancelar</Button>
              <Button type="submit" size="lg" className="bg-accent hover:bg-accent/90 px-10">Publicar Agora</Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
