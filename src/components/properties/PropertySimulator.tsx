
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
import { Calculator, Banknote, CalendarCheck, CheckCircle2, Loader2, MessageCircle, ArrowLeft, Send, AlertCircle, ShieldCheck } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

interface PropertySimulatorProps {
  property: Property;
}

export function PropertySimulator({ property }: PropertySimulatorProps) {
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  
  const { paymentTerms, price, allowNegotiation, sellerId } = property;
  const isOwner = user?.uid === sellerId;
  const minDownPaymentValue = paymentTerms?.minDownPaymentValue || 0;
  
  const [view, setView] = useState<'simulate' | 'negotiate'>('simulate');
  const [downPayment, setDownPayment] = useState(minDownPaymentValue);
  const [months, setMonths] = useState<number>(Math.min(12, paymentTerms?.maxDurationMonths || 12));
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
    if (isOwner) {
      toast({
        title: "Ação Inválida",
        description: "Você não pode enviar propostas para o seu próprio imóvel.",
        variant: "destructive",
      });
      return;
    }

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
      imovelTitle: property.title,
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
    if (isOwner) return;

    if (!user) {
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
      imovelTitle: property.title,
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

  if (!paymentTerms?.allowInstallments && !allowNegotiation) {
    return (
      <Card className="bg-white border shadow-xl rounded-[2rem] overflow-hidden">
        <CardContent className="p-8 text-center space-y-4">
          <div className="h-16 w-16 bg-muted rounded-2xl flex items-center justify-center mx-auto text-muted-foreground">
            <Banknote className="h-8 w-8" />
          </div>
          <div className="space-y-1">
            <p className="font-black text-primary text-xl">Preço Fixo à Vista</p>
            <p className="text-sm text-muted-foreground">Este imóvel não aceita parcelamento ou negociações no momento.</p>
          </div>
          <Button 
            className="w-full bg-primary font-bold h-12 rounded-xl" 
            onClick={() => isOwner ? toast({ title: "Modo Visualização" }) : (user ? handleRequestProposal() : router.push('/login'))}
          >
            {isOwner ? "Voltar ao Início" : "Tenho Interesse"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (isSubmitted) {
    return (
      <Card className="border-green-500 bg-green-50 shadow-2xl rounded-[2.5rem] sticky top-24 overflow-hidden">
        <CardContent className="p-10 text-center space-y-6">
          <div className="h-20 w-20 bg-green-500 rounded-3xl flex items-center justify-center mx-auto animate-bounce shadow-lg shadow-green-200">
            <CheckCircle2 className="h-12 w-12 text-white" />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-green-700">Enviado com Sucesso!</h3>
            <p className="text-sm text-green-600 leading-relaxed font-medium">
              Sua solicitação foi registrada. O vendedor entrará em contacto através do seu perfil.
            </p>
          </div>
          <Button 
            variant="outline" 
            className="w-full border-green-200 text-green-700 hover:bg-green-100 h-12 rounded-xl font-bold" 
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

  const durationOptions = [3, 6, 12, 24, 36, 48, 60].filter(m => m <= (paymentTerms?.maxDurationMonths || 0));
  if (paymentTerms?.allowInstallments && !durationOptions.includes(paymentTerms.maxDurationMonths)) {
    durationOptions.push(paymentTerms.maxDurationMonths);
    durationOptions.sort((a, b) => a - b);
  }

  return (
    <Card className="border-none shadow-2xl sticky top-24 overflow-hidden rounded-[2.5rem] bg-white">
      <CardHeader className={cn(
        "transition-colors duration-300 py-8",
        view === 'simulate' ? "bg-primary/5" : "bg-accent/5"
      )}>
        <div className="flex items-center justify-between">
          <CardTitle className={cn(
            "flex items-center gap-2 text-lg md:text-xl font-black uppercase tracking-tighter",
            view === 'simulate' ? "text-primary" : "text-accent"
          )}>
            {view === 'negotiate' && (
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 -ml-2 hover:bg-accent/10 text-accent rounded-full"
                onClick={() => setView('simulate')}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
            {view === 'simulate' ? <Calculator className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
            {view === 'simulate' ? "Simulador de Crédito" : "Negociar Preço"}
          </CardTitle>
          {isOwner && <ShieldCheck className="h-5 w-5 text-primary opacity-50" />}
        </div>
        <CardDescription className="font-medium">
          {isOwner 
            ? "Pré-visualização do proprietário."
            : (view === 'simulate' ? "Ajuste os valores para ver a sua prestação." : "Envie uma contraproposta ao vendedor.")
          }
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-8 space-y-8">
        {isOwner && (
          <div className="p-4 bg-primary/10 border border-primary/20 rounded-2xl flex items-start gap-3 animate-pulse">
            <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <p className="text-xs font-bold text-primary leading-tight">
              Você é o proprietário. O simulador está ativo apenas para que veja como os clientes visualizam o seu anúncio.
            </p>
          </div>
        )}

        {view === 'simulate' ? (
          <>
            {paymentTerms?.allowInstallments ? (
              <>
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs font-black text-muted-foreground uppercase tracking-widest">Valor da Entrada</Label>
                    <span className="text-primary font-black text-xl">{formatCurrency(downPayment)}</span>
                  </div>
                  <Slider
                    value={[downPayment]}
                    min={minDownPaymentValue}
                    max={price * 0.9}
                    step={100000}
                    onValueChange={(vals) => setDownPayment(vals[0])}
                    className="py-4"
                  />
                  <div className="p-3 bg-muted/30 rounded-xl text-center">
                    <p className="text-[10px] text-muted-foreground font-bold uppercase">Entrada mínima permitida:</p>
                    <p className="text-sm font-black text-foreground">{formatCurrency(minDownPaymentValue)}</p>
                  </div>
                </div>

                <Separator className="opacity-50" />

                <div className="space-y-4">
                  <Label className="text-xs font-black text-muted-foreground uppercase tracking-widest">Prazo para Pagamento</Label>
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
                          className="flex flex-col items-center justify-center h-12 rounded-xl border-2 border-muted bg-white p-2 hover:bg-primary/5 hover:border-primary/30 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all shadow-sm"
                        >
                          <span className="text-xs font-black">{m >= 12 ? `${m/12}A` : `${m}M`}</span>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <div className="bg-primary p-6 rounded-[2rem] space-y-1 shadow-xl shadow-primary/20 text-white">
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-80">Mensalidade Estimada</span>
                  <div className="flex justify-between items-end">
                    <span className="text-2xl font-black">{formatCurrency(monthlyPayment)}</span>
                    <span className="text-[9px] font-bold uppercase opacity-60 mb-1">Taxas Incluídas</span>
                  </div>
                </div>

                {!user && !isOwner && (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-amber-800 text-xs shadow-sm">
                    <AlertCircle className="h-5 w-5 shrink-0 text-amber-500" />
                    <p className="font-medium leading-relaxed">Você pode simular agora, mas precisará entrar na sua conta LarAngola para enviar esta proposta ao vendedor.</p>
                  </div>
                )}

                <Button 
                  className="w-full bg-primary hover:bg-primary/90 gap-2 h-14 text-lg font-black rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95"
                  onClick={handleRequestProposal}
                  disabled={isSubmitting || isOwner}
                >
                  {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <><CalendarCheck className="h-5 w-5" /> {isOwner ? "Bloqueado para Dono" : "Enviar Proposta"}</>}
                </Button>
              </>
            ) : (
              <div className="space-y-6 py-4">
                <div className="p-8 bg-muted/30 rounded-[2rem] text-center border-2 border-dashed border-muted-foreground/20 space-y-4">
                  <Banknote className="h-12 w-12 mx-auto text-muted-foreground/50" />
                  <div className="space-y-1">
                    <p className="text-sm font-black text-primary uppercase tracking-tighter">Apenas Pronto Pagamento</p>
                    <p className="text-xs text-muted-foreground font-medium leading-relaxed">Este vendedor optou por não aceitar parcelamento. O pagamento total deve ser feito no ato da escritura.</p>
                  </div>
                </div>
                <Button 
                  className="w-full bg-primary h-14 rounded-2xl font-black text-lg shadow-xl shadow-primary/20" 
                  onClick={() => isOwner ? toast({ title: "Você é o dono" }) : (user ? handleRequestProposal() : router.push('/login'))}
                  disabled={isOwner}
                >
                  {isOwner ? "Modo Vendedor" : "Tenho Interesse"}
                </Button>
              </div>
            )}

            {allowNegotiation && !isOwner && (
              <Button 
                variant="outline" 
                className="w-full border-accent text-accent hover:bg-accent/5 gap-2 h-12 font-black rounded-2xl uppercase text-xs tracking-widest"
                onClick={() => setView('negotiate')}
              >
                <MessageCircle className="h-5 w-5" /> Sugerir Contraproposta
              </Button>
            )}
          </>
        ) : (
          <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
            <div className="bg-accent/5 p-6 rounded-[2rem] border border-accent/10 space-y-1">
              <span className="text-[10px] font-black text-accent uppercase tracking-widest">Preço de Tabela</span>
              <p className="text-3xl font-black text-foreground">{formatCurrency(price)}</p>
            </div>

            <div className="space-y-4">
              <Label htmlFor="counter" className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Sua Proposta de Valor (AOA)</Label>
              <div className="relative">
                <span className="absolute left-5 top-5 font-black text-muted-foreground text-xl">AOA</span>
                <Input 
                  id="counter"
                  type="number"
                  placeholder="Ex: 12000000"
                  className="h-16 pl-16 text-2xl font-black bg-white rounded-[1.5rem] border-accent/20 focus:border-accent focus:ring-accent shadow-inner"
                  value={counterProposal}
                  onChange={(e) => setCounterProposal(e.target.value)}
                />
              </div>
              <p className="text-[10px] text-muted-foreground text-center italic">O vendedor será notificado e poderá aceitar ou recusar no portal.</p>
            </div>

            <div className="space-y-4 pt-2">
              <Button 
                className="w-full bg-accent hover:bg-accent/90 gap-2 h-14 text-lg font-black rounded-2xl shadow-xl shadow-accent/20 transition-all active:scale-95"
                onClick={handleSendCounterProposal}
                disabled={isSubmitting}
              >
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Send className="h-5 w-5" /> Enviar Contraproposta</>}
              </Button>
              <Button 
                variant="ghost" 
                className="w-full h-10 text-muted-foreground font-black text-[10px] uppercase tracking-widest"
                onClick={() => setView('simulate')}
              >
                Cancelar e voltar ao simulador
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
