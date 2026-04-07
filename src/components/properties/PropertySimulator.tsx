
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
    return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', maximumFractionDigits: 0 }).format(value);
  };

  const handleRequestProposal = () => {
    if (!user) {
      toast({ title: "Acesso Restrito", description: "Inicie sessão para solicitar compra." });
      router.push('/login');
      return;
    }
    if (isOwner) return;

    setIsSubmitting(true);
    const msg = `PROPOSTA: Entrada: ${formatCurrency(downPayment)} em ${months}x de ${formatCurrency(monthlyPayment)}.`;

    addDocumentNonBlocking(collection(db, 'inqueritos'), {
      compradorId: user.uid,
      compradorNome: profile?.nome || 'Utilizador',
      vendedorId: property.sellerId,
      vendedorNome: property.sellerName,
      imovelId: property.id,
      imovelTitle: property.title,
      mensagem: msg,
      dataCriacao: new Date().toISOString(),
      status: 'Novo',
      tipo: 'Simulação'
    });

    setTimeout(() => { setIsSubmitting(false); setIsSubmitted(true); }, 1000);
  };

  const handleSendCounterProposal = () => {
    if (!user) {
      toast({ title: "Acesso Restrito", description: "Inicie sessão para negociar." });
      router.push('/login');
      return;
    }
    if (!counterProposal) return;

    setIsSubmitting(true);
    const msg = `CONTRAPROPOSTA: Sugestão de valor total: ${formatCurrency(Number(counterProposal))}`;

    addDocumentNonBlocking(collection(db, 'inqueritos'), {
      compradorId: user.uid,
      compradorNome: profile?.nome || 'Utilizador',
      vendedorId: property.sellerId,
      vendedorNome: property.sellerName,
      imovelId: property.id,
      imovelTitle: property.title,
      mensagem: msg,
      dataCriacao: new Date().toISOString(),
      status: 'Novo',
      tipo: 'Contraproposta'
    });

    setTimeout(() => { setIsSubmitting(false); setIsSubmitted(true); }, 1000);
  };

  if (!isAvailable) {
    return (
      <Card className="border-orange-200 bg-orange-50 rounded-[2rem] p-8 text-center space-y-4">
        <Lock className="h-10 w-10 text-orange-500 mx-auto" />
        <h3 className="text-lg font-black text-orange-800 uppercase">Imóvel Indisponível</h3>
        <p className="text-xs text-orange-700">Este imóvel já não está disponível para negociação.</p>
      </Card>
    );
  }

  if (isSubmitted) {
    return (
      <Card className="border-emerald-500 bg-emerald-50 rounded-[2rem] p-8 text-center space-y-4">
        <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
        <h3 className="text-xl font-black text-emerald-700 uppercase">Proposta Enviada!</h3>
        <p className="text-xs text-emerald-600">Aguarde pela resposta do vendedor.</p>
        <Button variant="outline" className="w-full h-10 rounded-xl" onClick={() => setIsSubmitted(false)}>Simular Novamente</Button>
      </Card>
    );
  }

  const durationOptions = [3, 6, 12, 24, 36, 48, 60].filter(m => m <= (paymentTerms?.maxDurationMonths || 12));

  return (
    <Card className="border-none shadow-2xl rounded-[2rem] bg-white overflow-hidden">
      <CardHeader className={cn("p-6", view === 'simulate' ? "bg-primary/5" : "bg-accent/5")}>
        <div className="flex items-center gap-2">
          {view === 'negotiate' && <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setView('simulate')}><ArrowLeft className="h-4 w-4" /></Button>}
          <CardTitle className="text-sm font-black uppercase flex items-center gap-2">
            {view === 'simulate' ? <Calculator className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />}
            {view === 'simulate' ? "Simulador" : "Negociar"}
          </CardTitle>
        </div>
      </CardHeader>
      
      <CardContent className="p-6 space-y-8">
        {view === 'simulate' ? (
          <>
            <div className="space-y-4">
              <Label className="text-[10px] font-black text-slate-400 uppercase">Entrada</Label>
              <div className="flex justify-between font-black text-primary text-lg"><span>{formatCurrency(downPayment)}</span></div>
              <Slider value={[downPayment]} min={minDownPaymentValue} max={price * 0.8} step={100000} onValueChange={(v) => setDownPayment(v[0])} />
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] font-black text-slate-400 uppercase">Meses</Label>
              <RadioGroup value={months.toString()} onValueChange={(v) => setMonths(parseInt(v))} className="grid grid-cols-4 gap-2">
                {durationOptions.map((m) => (
                  <Label key={m} htmlFor={`m-${m}`} className="flex items-center justify-center h-10 rounded-xl border-2 cursor-pointer transition-all [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/5">
                    <RadioGroupItem value={m.toString()} id={`m-${m}`} className="sr-only" />
                    <span className="text-xs font-black">{m}M</span>
                  </Label>
                ))}
              </RadioGroup>
            </div>
            <div className="bg-primary p-6 rounded-[2rem] text-white">
              <span className="text-[9px] font-black uppercase opacity-80">Mensalidade</span>
              <p className="text-2xl font-black">{formatCurrency(monthlyPayment)}</p>
            </div>
            <Button className="w-full h-14 bg-primary text-lg font-black rounded-2xl uppercase" onClick={handleRequestProposal} disabled={isSubmitting || isOwner}>
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Solicitar Compra"}
            </Button>
            {allowNegotiation && !isOwner && (
              <Button variant="ghost" className="w-full text-accent h-10 font-black text-[10px] uppercase" onClick={() => setView('negotiate')}>Sugerir outro valor</Button>
            )}
          </>
        ) : (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black text-slate-400 uppercase">Sua Oferta (AOA)</Label>
              <Input type="number" className="h-14 text-xl font-black rounded-xl bg-slate-50" value={counterProposal} onChange={(e) => setCounterProposal(e.target.value)} />
            </div>
            <Button className="w-full bg-accent h-14 text-lg font-black rounded-2xl uppercase" onClick={handleSendCounterProposal} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Enviar Proposta"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
