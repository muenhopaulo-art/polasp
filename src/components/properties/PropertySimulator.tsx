
"use client";

import { useState, useEffect } from 'react';
import { Property } from '@/types/property';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calculator, Banknote, CalendarCheck, CheckCircle2, Loader2, MessageCircle, ArrowLeft, Send, AlertCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

interface PropertySimulatorProps {
  property: Property;
}

export function PropertySimulator({ property }: PropertySimulatorProps) {
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  
  const { paymentTerms, price, allowNegotiation } = property;
  const minDownPaymentValue = (price * paymentTerms.minDownPaymentPercentage) / 100;
  
  const [view, setView] = useState<'simulate' | 'negotiate'>('simulate');
  const [downPayment, setDownPayment] = useState(minDownPaymentValue);
  const [months, setMonths] = useState<number>(Math.min(12, paymentTerms.maxDurationMonths));
  const [monthlyPayment, setMonthlyPayment] = useState(0);
  const [counterProposal, setCounterProposal] = useState<string>('');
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
    if (!user) {
      toast({
        title: "Identificação Necessária",
        description: "Por favor, entre na sua conta para enviar uma proposta oficial.",
        variant: "destructive",
      });
      router.push('/login');
      return;
    }

    setIsSubmitting(true);
    
    const inquiryData = {
      compradorId: user.uid,
      vendedorId: property.sellerId,
      imovelId: property.id,
      mensagem: `Simulação de compra: Entrada de ${formatCurrency(downPayment)} e ${months} parcelas de ${formatCurrency(monthlyPayment)}.`,
      dataCriacao: new Date().toISOString(),
      status: 'Novo',
      tipo: 'Simulação'
    };

    addDocumentNonBlocking(collection(db, 'inqueritos'), inquiryData);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      toast({
        title: "Proposta Enviada!",
        description: "O vendedor recebeu sua simulação e entrará em contato.",
      });
    }, 1500);
  };

  const handleSendCounterProposal = () => {
    if (!user) {
      toast({
        title: "Identificação Necessária",
        description: "Por favor, entre na sua conta para enviar uma contraproposta.",
        variant: "destructive",
      });
      router.push('/login');
      return;
    }

    if (!counterProposal || isNaN(Number(counterProposal))) {
      toast({
        title: "Valor Inválido",
        description: "Por favor, insira um valor numérico para sua contraproposta.",
        variant: "destructive"
      });
      return;
    }
    
    setIsSubmitting(true);

    const inquiryData = {
      compradorId: user.uid,
      vendedorId: property.sellerId,
      imovelId: property.id,
      mensagem: `Contraproposta sugerida: ${formatCurrency(Number(counterProposal))}.`,
      dataCriacao: new Date().toISOString(),
      status: 'Novo',
      tipo: 'Contraproposta'
    };

    addDocumentNonBlocking(collection(db, 'inqueritos'), inquiryData);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      toast({
        title: "Contraproposta Enviada!",
        description: `Sua sugestão de ${formatCurrency(Number(counterProposal))} foi encaminhada.`,
      });
    }, 1500);
  };

  if (!paymentTerms.allowInstallments && !allowNegotiation) {
    return (
      <Card className="bg-muted/30">
        <CardContent className="p-6 text-center space-y-3">
          <Banknote className="h-10 w-10 mx-auto text-muted-foreground" />
          <div className="space-y-1">
            <p className="font-bold text-primary">Preço Fixo à Vista</p>
            <p className="text-xs text-muted-foreground">Este imóvel não aceita parcelamento ou negociações.</p>
          </div>
          <Button className="w-full bg-primary font-bold" onClick={() => user ? handleRequestProposal() : router.push('/login')}>
            Tenho Interesse
          </Button>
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
          <h3 className="text-xl font-bold text-green-700">Enviado com Sucesso!</h3>
          <p className="text-sm text-green-600 leading-relaxed">
            Sua solicitação foi registrada. O vendedor entrará em contacto através do seu perfil.
          </p>
          <Button 
            variant="outline" 
            className="w-full border-green-200 text-green-700 hover:bg-green-100" 
            onClick={() => {
              setIsSubmitted(false);
              setView('simulate');
            }}
          >
            Fazer outra simulação
          </Button>
        </CardContent>
      </Card>
    );
  }

  const durationOptions = [3, 6, 12, 24, 36, 48, 60].filter(m => m <= paymentTerms.maxDurationMonths);
  if (paymentTerms.allowInstallments && !durationOptions.includes(paymentTerms.maxDurationMonths)) {
    durationOptions.push(paymentTerms.maxDurationMonths);
    durationOptions.sort((a, b) => a - b);
  }

  return (
    <Card className="border-primary/20 shadow-lg sticky top-24 overflow-hidden">
      <CardHeader className={cn(
        "transition-colors duration-300",
        view === 'simulate' ? "bg-primary/5" : "bg-accent/5"
      )}>
        <div className="flex items-center justify-between">
          <CardTitle className={cn(
            "flex items-center gap-2 text-lg md:text-xl",
            view === 'simulate' ? "text-primary" : "text-accent"
          )}>
            {view === 'negotiate' && (
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 -ml-2 hover:bg-accent/10 text-accent"
                onClick={() => setView('simulate')}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
            {view === 'simulate' ? <Calculator className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
            {view === 'simulate' ? "Plano de Pagamento" : "Negociar Preço"}
          </CardTitle>
        </div>
        <CardDescription>
          {view === 'simulate' 
            ? "Simule parcelas livremente abaixo."
            : "Sugira um valor diferente para este imóvel."
          }
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-6 space-y-6">
        {view === 'simulate' ? (
          <>
            {paymentTerms.allowInstallments ? (
              <>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <Label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Entrada</Label>
                    <span className="text-primary font-bold text-lg">{formatCurrency(downPayment)}</span>
                  </div>
                  <Slider
                    value={[downPayment]}
                    min={minDownPaymentValue}
                    max={price * 0.9}
                    step={100000}
                    onValueChange={(vals) => setDownPayment(vals[0])}
                    className="py-4"
                  />
                  <p className="text-[10px] text-muted-foreground text-center italic">Mínimo de {paymentTerms.minDownPaymentPercentage}% definido pelo vendedor.</p>
                </div>

                <Separator />

                <div className="space-y-4">
                  <Label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Prazo (Meses)</Label>
                  <RadioGroup 
                    value={months.toString()} 
                    onValueChange={(v) => setMonths(parseInt(v))}
                    className="grid grid-cols-4 gap-2"
                  >
                    {durationOptions.map((m) => (
                      <div key={m}>
                        <RadioGroupItem value={m.toString()} id={`m-${m}`} className="peer sr-only" />
                        <Label
                          htmlFor={`m-${m}`}
                          className="flex flex-col items-center justify-center rounded-xl border-2 border-muted bg-popover p-2 hover:bg-primary/5 hover:border-primary/30 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all"
                        >
                          <span className="text-xs font-bold">{m >= 12 ? `${m/12}A` : `${m}M`}</span>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold">Mensalidade:</span>
                    <div className="text-right">
                      <span className="text-xl font-black text-primary block">{formatCurrency(monthlyPayment)}</span>
                      <p className="text-[9px] text-muted-foreground uppercase font-bold">Sem juros aplicados</p>
                    </div>
                  </div>
                </div>

                {!user && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-amber-800 text-xs">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <p>Você pode simular, mas precisará entrar na conta para enviar a proposta.</p>
                  </div>
                )}

                <Button 
                  className="w-full bg-primary hover:bg-primary/90 gap-2 h-14 text-lg font-black rounded-2xl shadow-lg shadow-primary/20"
                  onClick={handleRequestProposal}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <><CalendarCheck className="h-5 w-5" /> Enviar Proposta</>}
                </Button>
              </>
            ) : (
              <div className="space-y-4 py-4">
                <div className="p-4 bg-muted/50 rounded-2xl text-center border border-dashed">
                  <Banknote className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm font-medium">Este vendedor aceita apenas pagamento integral à vista.</p>
                </div>
                <Button className="w-full bg-primary h-14 rounded-2xl font-black text-lg" onClick={() => user ? handleRequestProposal() : router.push('/login')}>
                  Tenho Interesse
                </Button>
              </div>
            )}

            {allowNegotiation && (
              <Button 
                variant="outline" 
                className="w-full border-accent text-accent hover:bg-accent/5 gap-2 h-12 font-bold rounded-2xl"
                onClick={() => setView('negotiate')}
              >
                <MessageCircle className="h-5 w-5" /> Sugerir Contraproposta
              </Button>
            )}
          </>
        ) : (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
            <div className="bg-accent/5 p-4 rounded-2xl border border-accent/10">
              <span className="text-xs font-bold text-accent uppercase tracking-widest">Preço do Vendedor</span>
              <p className="text-2xl font-black text-foreground">{formatCurrency(price)}</p>
            </div>

            <div className="space-y-3">
              <Label htmlFor="counter" className="text-sm font-bold text-muted-foreground uppercase">Sua Sugestão (AOA)</Label>
              <div className="relative">
                <span className="absolute left-4 top-4 font-black text-muted-foreground text-xl">AOA</span>
                <Input 
                  id="counter"
                  type="number"
                  placeholder="Ex: 12000000"
                  className="h-16 pl-16 text-2xl font-black bg-white rounded-2xl border-accent/20 focus:border-accent focus:ring-accent"
                  value={counterProposal}
                  onChange={(e) => setCounterProposal(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-3">
              <Button 
                className="w-full bg-accent hover:bg-accent/90 gap-2 h-14 text-lg font-black rounded-2xl shadow-lg shadow-accent/20"
                onClick={handleSendCounterProposal}
                disabled={isSubmitting}
              >
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Send className="h-5 w-5" /> Enviar Contraproposta</>}
              </Button>
              <Button 
                variant="ghost" 
                className="w-full h-10 text-muted-foreground font-medium"
                onClick={() => setView('simulate')}
              >
                Voltar ao simulador
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
