
"use client";

import { useState, useEffect } from 'react';
import { Property } from '@/types/property';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calculator, CheckCircle2, Loader2, MessageCircle, ArrowLeft, Lock } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useDoc, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface PropertySimulatorProps {
  property: Property;
}

export function PropertySimulator({ property }: PropertySimulatorProps) {
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  
  const { paymentTerms, price, allowNegotiation, sellerId, status } = property;
  const isOwner = user?.uid === sellerId;
  const isAvailable = status === 'disponivel';
  const minDownPaymentValue = paymentTerms?.minDownPaymentValue || 0;
  
  const profileRef = useMemoFirebase(() => user ? doc(db, 'user_profiles', user.uid) : null, [db, user]);
  const { data: profile } = useDoc(profileRef);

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
    if (!user || !profile) {
      toast({
        title: "Acesso Restrito",
        description: "Por favor, inicie sessão para solicitar uma proposta.",
      });
      router.push('/login');
      return;
    }

    if (isOwner || !isAvailable) return;

    setIsSubmitting(true);
    
    const detailedMessage = `PROPOSTA ESTRUTURADA:
- Valor Real: ${formatCurrency(price)}
- Entrada: ${formatCurrency(downPayment)}
- Prazo: ${months} meses
- Mensalidade: ${formatCurrency(monthlyPayment)}/mês`;

    addDocumentNonBlocking(collection(db, 'inqueritos'), {
      compradorId: user.uid,
      compradorNome: profile.nome,
      vendedorId: property.sellerId,
      vendedorNome: property.sellerName,
      imovelId: property.id,
      imovelTitle: property.title,
      mensagem: detailedMessage,
      dataCriacao: new Date().toISOString(),
      status: 'Novo',
      tipo: 'Simulação'
    });

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      toast({ title: "Proposta Enviada!", description: "Aguarde a aceitação do vendedor." });
    }, 1500);
  };

  const handleSendCounterProposal = () => {
    if (!user || !profile) {
      toast({
        title: "Acesso Restrito",
        description: "Por favor, inicie sessão para enviar uma contraproposta.",
      });
      router.push('/login');
      return;
    }

    if (isOwner || !isAvailable) return;
    
    if (!counterProposal || Number(counterProposal) <= 0) {
      toast({
        title: "Valor Inválido",
        description: "Por favor, insira um valor válido para a contraproposta.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    const detailedMessage = `CONTRAPROPOSTA:
- Valor Sugerido: ${formatCurrency(Number(counterProposal))}
- (Aguardando simulação de prestações)`;

    addDocumentNonBlocking(collection(db, 'inqueritos'), {
      compradorId: user.uid,
      compradorNome: profile.nome,
      vendedorId: property.sellerId,
      vendedorNome: property.sellerName,
      imovelId: property.id,
      imovelTitle: property.title,
      mensagem: detailedMessage,
      dataCriacao: new Date().toISOString(),
      status: 'Novo',
      tipo: 'Contraproposta'
    });

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      toast({ title: "Contraproposta Enviada!" });
    }, 1500);
  };

  if (!isAvailable) {
    return (
      <Card className="border-orange-200 bg-orange-50 shadow-2xl rounded-[2rem] text-center p-8 space-y-6">
        <Lock className="h-12 w-12 text-orange-500 mx-auto" />
        <h3 className="text-xl font-black text-orange-800 uppercase">Imóvel Indisponível</h3>
        <p className="text-xs text-orange-700 font-medium leading-relaxed">Este imóvel encontra-se atualmente sob negociação ou já foi vendido.</p>
        <Button asChild variant="outline" className="w-full h-12 rounded-xl border-orange-300 text-orange-800 hover:bg-orange-100 font-black uppercase text-[10px] tracking-widest">
          <Link href="/properties">Explorar Outros Imóveis</Link>
        </Button>
      </Card>
    );
  }

  if (isSubmitted) {
    return (
      <Card className="border-emerald-500 bg-emerald-50 shadow-2xl rounded-[2rem] p-10 text-center space-y-6">
        <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
        <h3 className="text-2xl font-black text-emerald-700 uppercase tracking-tighter">Enviado!</h3>
        <p className="text-xs text-emerald-600 font-medium leading-relaxed">O vendedor irá analisar a sua proposta e entrar em contacto via plataforma.</p>
        <Button variant="outline" className="w-full h-12 rounded-xl font-bold" onClick={() => setIsSubmitted(false)}>Nova Simulação</Button>
      </Card>
    );
  }

  const durationOptions = [3, 6, 12, 24, 36, 48, 60].filter(m => m <= (paymentTerms?.maxDurationMonths || 12));

  return (
    <Card className="border-none shadow-2xl rounded-[2rem] md:rounded-[2.5rem] bg-white overflow-hidden">
      <CardHeader className={cn("p-6 md:py-8", view === 'simulate' ? "bg-primary/5" : "bg-accent/5")}>
        <div className="flex items-center gap-2">
          {view === 'negotiate' && <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setView('simulate')}><ArrowLeft className="h-4 w-4" /></Button>}
          <CardTitle className={cn("text-sm md:text-lg font-black uppercase tracking-tighter flex items-center gap-2", view === 'simulate' ? "text-primary" : "text-accent")}>
            {view === 'simulate' ? <Calculator className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
            {view === 'simulate' ? "Simulador" : "Negociar"}
          </CardTitle>
        </div>
      </CardHeader>
      
      <CardContent className="p-6 md:p-8 space-y-8">
        {view === 'simulate' ? (
          <>
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1">
                <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Entrada Mínima</Label>
                <span className="text-primary font-black text-lg md:text-xl">{formatCurrency(downPayment)}</span>
              </div>
              <Slider value={[downPayment]} min={minDownPaymentValue} max={price * 0.9} step={100000} onValueChange={(vals) => setDownPayment(vals[0])} />
            </div>

            <div className="space-y-4">
              <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Prazo (Meses)</Label>
              <RadioGroup value={months.toString()} onValueChange={(v) => setMonths(parseInt(v))} className="grid grid-cols-4 gap-2">
                {durationOptions.map((m) => (
                  <Label key={m} htmlFor={`m-${m}`} className="flex items-center justify-center h-10 rounded-xl border-2 border-slate-100 cursor-pointer transition-all hover:bg-slate-50 [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/5">
                    <RadioGroupItem value={m.toString()} id={`m-${m}`} className="sr-only" />
                    <span className="text-xs font-black">{m}M</span>
                  </Label>
                ))}
              </RadioGroup>
            </div>

            <div className="bg-primary p-6 rounded-[2rem] text-white shadow-xl shadow-primary/20">
              <span className="text-[9px] font-black uppercase opacity-80 tracking-widest">Prestação Estimada</span>
              <p className="text-2xl font-black break-all">{formatCurrency(monthlyPayment)}</p>
            </div>

            <Button className="w-full h-16 bg-primary text-lg font-black rounded-2xl shadow-xl active:scale-95 uppercase tracking-tighter" onClick={handleRequestProposal} disabled={isSubmitting || isOwner}>
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Solicitar Compra"}
            </Button>

            {allowNegotiation && !isOwner && (
              <Button variant="outline" className="w-full border-accent text-accent h-12 font-black rounded-2xl text-[10px] uppercase tracking-widest" onClick={() => setView('negotiate')}>Sugerir Valor Diferente</Button>
            )}
          </>
        ) : (
          <div className="space-y-8">
            <div className="space-y-4">
              <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sua Proposta (AOA)</Label>
              <Input type="number" className="h-16 text-2xl font-black rounded-[1.5rem] bg-slate-50 border-none shadow-inner" placeholder="0" value={counterProposal} onChange={(e) => setCounterProposal(e.target.value)} />
            </div>
            <Button className="w-full bg-accent h-16 text-lg font-black rounded-2xl shadow-xl active:scale-95 uppercase tracking-tighter" onClick={handleSendCounterProposal} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Enviar Contraproposta"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
