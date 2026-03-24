"use client";

import { useState } from 'react';
import { generatePropertyDescription } from '@/ai/flows/generate-property-description-flow';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface AIPropertyDescriptionGeneratorProps {
  formData: {
    propertyType: 'terreno' | 'casa inacabada' | 'casa acabada';
    location: string;
    sizeInSquareMeters: number;
    currentCondition: string;
    paymentOptions: string;
    amenities: string[];
    uniqueSellingPoints: string[];
  };
  onGenerated: (description: string) => void;
}

export function AIPropertyDescriptionGenerator({ formData, onGenerated }: AIPropertyDescriptionGeneratorProps) {
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!formData.location || !formData.sizeInSquareMeters || !formData.currentCondition) {
      toast({
        title: "Dados incompletos",
        description: "Por favor, preencha a localização, tamanho e condição atual primeiro.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const result = await generatePropertyDescription({
        propertyType: formData.propertyType,
        location: formData.location,
        sizeInSquareMeters: formData.sizeInSquareMeters,
        currentCondition: formData.currentCondition,
        paymentOptions: formData.paymentOptions,
        amenities: formData.amenities,
        uniqueSellingPoints: formData.uniqueSellingPoints
      });
      
      onGenerated(result.description);
      toast({
        title: "Descrição Gerada",
        description: "A IA criou uma descrição incrível para o seu anúncio!",
      });
    } catch (error) {
      console.error(error);
      toast({
        title: "Erro ao gerar",
        description: "Não foi possível gerar a descrição no momento.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button 
      type="button" 
      variant="outline" 
      onClick={handleGenerate}
      disabled={loading}
      className="flex items-center gap-2 border-primary/50 text-primary hover:bg-primary/5"
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
      {loading ? "Gerando..." : "Melhorar com IA"}
    </Button>
  );
}
