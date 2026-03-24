"use client";

import { useState, useEffect } from 'react';
import { Property } from '@/types/property';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Calculator, Banknote, CalendarCheck, CheckCircle2, Loader2, MessageCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface PropertySimulatorProps {
  property: Property;
}

export function PropertySimulator({ property }: PropertySimulatorProps) {
  const { paymentTerms, price, allowNegotiation } = property;
  const minDownPayment = (price * paymentTerms.minDownPaymentPercentage) / 100;
  
  const [downPayment, setDownPayment] = useState(minDownPayment);
  const [months, setMonths] = useState<number>(Math.min(12, paymentTerms.maxDurationMonths));
  const [monthlyPayment, setMonthlyPayment] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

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

  const handleRequestProposal = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      toast({
        title: "Proposta Enviada!",
        description: "O vendedor receberá seus dados e entrará em contato em breve.",
      });
    }, 2000);
  };

  const handleNegotiate = () => {
    toast({
      title: "Chat de Negociação",
      description: "Abrindo canal direto com o vendedor para negociar o valor...",
    });
  };

  if (!paymentTerms.allowInstallments && !allowNegotiation) {
    return (
      <Card className="bg-muted/30">
        <CardContent className="p-6 text-center space-y-3">
          <Banknote className="h-10 w-10 mx-auto text-muted-foreground" />
          <div className="space-y-1">
            <p className="font-bold text-primary">Preço Fixo</p>
            <p className="text-xs text-muted-foreground">Este imóvel aceita apenas pagamento integral e o valor não é negociável.</p>
          </div>
          <Button className="w-full bg-primary font-bold">Tenho Interesse</Button>
        </CardContent>
      </Card>
    );
  }

  if (isSubmitted) {
    return (
      <Card className="border-green-500 bg-green-50 shadow-lg sticky top-24">
        <CardContent className="p-8 text-center space-y-4">
          <div className="h-16 w-16 bg-green-500 rounded-full flex items-center justify-center mx-auto animate-bounce">
            <CheckCircle2 className="h-10 w-10 text-white" />
          </div>
          <h3 className="text-xl font-bold text-green-700">Proposta Enviada!</h3>
          <p className="text-sm text-green-600 leading-relaxed">
            Sua simulação de <strong>{formatCurrency(monthlyPayment)}/mês</strong> por <strong>{months} meses</strong> foi registrada.
          </p>
          <Button variant="outline" className="w-full border-green-200 text-green-700 hover:bg-green-100" onClick={() => setIsSubmitted(false)}>
            Nova Simulação
          </Button>
        </CardContent>
      </Card>
    );
  }

  const durationOptions = [3, 6, 12, 24, 36, 48, 60].filter(m => m <= paymentTerms.maxDurationMonths);
  if (!durationOptions.includes(paymentTerms.maxDurationMonths) && paymentTerms.allowInstallments) {
    durationOptions.push(paymentTerms.maxDurationMonths);
    durationOptions.sort((a, b) => a - b);
  }

  return (
    <Card className="border-primary/20 shadow-lg sticky top-24">
      <CardHeader className="bg-primary/5 rounded-t-lg">
        <CardTitle className="flex items-center gap-2 text-primary">
          <Calculator className="h-5 w-5" />
          {paymentTerms.allowInstallments ? "Simulador de Parcelas" : "Opções de Compra"}
        </CardTitle>
        <CardDescription>
          {paymentTerms.allowInstallments ? "Ajuste a entrada e o prazo." : "Este imóvel aceita apenas pagamento integral."}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-6 space-y-6">
        {paymentTerms.allowInstallments && (
          <>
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
              <p className="text-xs text-muted-foreground">Mínimo de {paymentTerms.minDownPaymentPercentage}%</p>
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
                    <RadioGroupItem value={m.toString()} id={`m-${m}`} className="peer sr-only" />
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
              <div className="flex justify-between text-xs">
                <span>Restante a parcelar:</span>
                <span className="font-medium">{formatCurrency(price - downPayment)}</span>
              </div>
              <Separator className="bg-accent/10" />
              <div className="flex justify-between items-center pt-1">
                <span className="text-sm font-bold">Mensalidade:</span>
                <span className="text-xl font-bold text-accent">{formatCurrency(monthlyPayment)}</span>
              </div>
            </div>
          </>
        )}

        <div className="space-y-3">
          {paymentTerms.allowInstallments && (
            <Button 
              className="w-full bg-primary hover:bg-primary/90 gap-2 h-12 text-lg font-bold"
              onClick={handleRequestProposal}
              disabled={isSubmitting}
            >
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <><CalendarCheck className="h-5 w-5" /> Solicitar Parcelamento</>}
            </Button>
          )}

          {allowNegotiation && (
            <Button 
              variant="outline" 
              className="w-full border-accent text-accent hover:bg-accent/5 gap-2 h-12 font-bold"
              onClick={handleNegotiate}
            >
              <MessageCircle className="h-5 w-5" /> Negociar Valor
            </Button>
          )}
          
          {!paymentTerms.allowInstallments && !allowNegotiation && (
             <Button className="w-full bg-primary h-12 font-bold">Tenho Interesse</Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
