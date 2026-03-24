"use client";

import { useState, useEffect } from 'react';
import { Property } from '@/types/property';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Calculator, Banknote, CalendarCheck } from 'lucide-react';

interface PropertySimulatorProps {
  property: Property;
}

export function PropertySimulator({ property }: PropertySimulatorProps) {
  const { paymentTerms, price } = property;
  const minDownPayment = (price * paymentTerms.minDownPaymentPercentage) / 100;
  
  const [downPayment, setDownPayment] = useState(minDownPayment);
  // Se o maxDurationMonths for menor que 12, inicializa com o máximo permitido, senão usa 12 como padrão se disponível
  const [months, setMonths] = useState<number>(Math.min(12, paymentTerms.maxDurationMonths));
  const [monthlyPayment, setMonthlyPayment] = useState(0);

  useEffect(() => {
    const remaining = price - downPayment;
    setMonthlyPayment(remaining / months);
  }, [downPayment, months, price]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
      maximumFractionDigits: 0,
    }).format(value);
  };

  if (!paymentTerms.allowInstallments) {
    return (
      <Card className="bg-muted/30">
        <CardContent className="p-6 text-center">
          <Banknote className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
          <p className="font-medium text-muted-foreground">Este imóvel aceita apenas pagamento integral à vista.</p>
        </CardContent>
      </Card>
    );
  }

  // Opções inteligentes de parcelas baseadas no limite do imóvel
  const durationOptions = [3, 6, 12, 24, 36, 48, 60].filter(m => m <= paymentTerms.maxDurationMonths);
  // Garante que o limite máximo está sempre incluído se não estiver nos padrões acima
  if (!durationOptions.includes(paymentTerms.maxDurationMonths)) {
    durationOptions.push(paymentTerms.maxDurationMonths);
    durationOptions.sort((a, b) => a - b);
  }

  return (
    <Card className="border-primary/20 shadow-lg sticky top-24">
      <CardHeader className="bg-primary/5 rounded-t-lg">
        <CardTitle className="flex items-center gap-2 text-primary">
          <Calculator className="h-5 w-5" />
          Simulador de Parcelas
        </CardTitle>
        <CardDescription>
          Ajuste o valor de entrada e escolha o prazo.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Label className="text-sm font-bold">Valor de Entrada</Label>
            <span className="text-primary font-bold">{formatCurrency(downPayment)}</span>
          </div>
          <Slider
            value={[downPayment]}
            min={minDownPayment}
            max={price * 0.9}
            step={100000}
            onValueChange={(vals) => setDownPayment(vals[0])}
            className="py-4"
          />
          <p className="text-xs text-muted-foreground">Mínimo de {paymentTerms.minDownPaymentPercentage}% ({formatCurrency(minDownPayment)})</p>
        </div>

        <Separator />

        <div className="space-y-4">
          <Label className="text-sm font-bold">Tempo de Pagamento</Label>
          <RadioGroup 
            value={months.toString()} 
            onValueChange={(v) => setMonths(parseInt(v))}
            className="grid grid-cols-2 sm:grid-cols-4 gap-2"
          >
            {durationOptions.map((m) => (
              <div key={m}>
                <RadioGroupItem
                  value={m.toString()}
                  id={`m-${m}`}
                  className="peer sr-only"
                />
                <Label
                  htmlFor={`m-${m}`}
                  className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-2 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                >
                  <span className="text-xs font-bold">{m >= 12 ? `${m/12}A` : `${m}M`}</span>
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div className="bg-accent/5 p-4 rounded-lg border border-accent/20 space-y-2">
          <div className="flex justify-between text-xs md:text-sm">
            <span>Restante a parcelar:</span>
            <span className="font-medium">{formatCurrency(price - downPayment)}</span>
          </div>
          <Separator className="bg-accent/10" />
          <div className="flex justify-between items-center pt-1">
            <span className="text-xs md:text-sm font-bold">Mensalidade:</span>
            <span className="text-lg md:text-xl font-bold text-accent">{formatCurrency(monthlyPayment)}</span>
          </div>
        </div>

        <Button className="w-full bg-accent hover:bg-accent/90 gap-2 h-12 text-lg font-bold">
          <CalendarCheck className="h-5 w-5" />
          Solicitar Proposta
        </Button>
      </CardContent>
    </Card>
  );
}
