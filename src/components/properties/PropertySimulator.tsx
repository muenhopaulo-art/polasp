
"use client";

import { useState, useEffect } from 'react';
import { Property } from '@/types/property';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calculator, CheckCircle2, Loader2, MessageCircle, ArrowLeft, Lock, Key, Calendar } from 'lucide-react';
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
  
  const { paymentTerms, price, allowNegotiation, sellerId, status, transactionType } = property;
  const isOwner = user?.uid === sellerId;
  const isAvailable = status === 'disponivel';
  const isRental = transactionType === 'arrendamento';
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

  const handleRequestRental = () => {
    if (!user) {
      toast({ title: "Inicie Sessão", description: "Inicie sessão para solicitar arrendamento." });
      router.push('/login');
      return;
    }
    setIsSubmitting(true);
    const msg = `SOLICITAÇÃO DE ARRENDAMENTO: Tenho interesse em arrendar este imóvel por ${formatCurrency(price)}/mês. Gostaria de agendar uma visita.`;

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
      tipo: 'Arrendamento'
    });

    setTimeout(() => { setIsSubmitting(false); setIsSubmitted(true); }, 1000);
  };

  const handleRequestProposal = () => {
    if (!user) {
      toast({ title: "Acesso Restrito", description: "Inicie sessão para solicitar compra." });
      router.push('/login');
      return;
    }
    if (isOwner) return;

    setIsSubmitting(true);
    const msg = `PROPOSTA DE COMPRA: Entrada: ${formatCurrency(downPayment)} em ${months}x de ${formatCurrency(monthlyPayment)}.`;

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
      <Card className="border-orange-200 bg-orange-50 rounded-[2rem] p-8 text-center space-y-4 shadow-xl">
        <Lock className="h-10 w-10 text-orange-500 mx-auto" />
        <h3 className="text-lg font-black text-orange-800 uppercase">Imóvel Indisponível</h3>
        <p className="text-xs text-orange-700 font-bold">Este imóvel já não está disponível para negociação no polasp.</p>
      </Card>
    );
  }

  if (isSubmitted) {
    return (
      <Card className="border-emerald-500 bg-emerald-50 rounded-[2rem] p-8 text-center space-y-4 shadow-2xl">
        <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="h-10 w-10 text-emerald-500" />
        </div>
        <h3 className="text-xl font-black text-emerald-700 uppercase">Proposta Enviada!</h3>
        <p className="text-xs text-emerald-600 font-bold">O proprietário e a equipa polasp foram notificados.</p>
        <Button variant="outline" className="w-full h-12 rounded-xl border-emerald-200 text-emerald-700 font-black uppercase text-[10px]" onClick={() => setIsSubmitted(false)}>Simular Novamente</Button>
      </Card>
    );
  }

  const durationOptions = [3, 6, 12, 24, 36, 48, 60].filter(m => m <= (paymentTerms?.maxDurationMonths || 12));

  return (
    <Card className="border-none shadow-2xl rounded-[2.5rem] bg-white overflow-hidden">
      <CardHeader className={cn("p-8", view === 'simulate' ? "bg-slate-50" : "bg-accent/5")}>
        <div className="flex items-center gap-2">
          {view === 'negotiate' && <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setView('simulate')}><ArrowLeft className="h-4 w-4" /></Button>}
          <CardTitle className="text-sm font-black uppercase flex items-center gap-2 text-slate-800">
            {isRental ? <Key className="h-4 w-4 text-blue-600" /> : <Calculator className="h-4 w-4 text-primary" />}
            {isRental ? "Arrendamento polasp" : view === 'simulate' ? "Simulador de Compra" : "Negociar Valor"}
          </CardTitle>
        </div>
      </CardHeader>
      
      <CardContent className="p-8 space-y-8">
        {isRental ? (
          <div className="space-y-6">
            <div className="bg-blue-50 p-6 rounded-[2rem] border border-blue-100">
              <span className="text-[10px] font-black uppercase text-blue-600 mb-1 block">Renda Mensal</span>
              <p className="text-3xl font-black text-blue-900">{formatCurrency(price)}</p>
              <p className="text-[10px] text-blue-400 font-bold mt-2 uppercase">Taxas polasp incluídas no valor final</p>
            </div>
            <div className="space-y-4">
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                Intermediação segura pela polasp. Validamos toda a documentação do proprietário antes de assinar o contrato.
              </p>
              <Button className="w-full h-16 bg-blue-600 hover:bg-blue-700 text-white text-base font-black rounded-2xl uppercase shadow-xl shadow-blue-900/20" onClick={handleRequestRental} disabled={isSubmitting || isOwner}>
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Solicitar Arrendamento"}
              </Button>
            </div>
          </div>
        ) : view === 'simulate' ? (
          <>
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Valor de Entrada</Label>
                  <span className="font-black text-primary text-xl">{formatCurrency(downPayment)}</span>
                </div>
                <Slider value={[downPayment]} min={minDownPaymentValue} max={price * 0.9} step={100000} onValueChange={(v) => setDownPayment(v[0])} className="py-4" />
                <p className="text-[9px] text-slate-400 font-bold uppercase text-center">Mínimo de entrada: {formatCurrency(minDownPaymentValue)}</p>
              </div>
              <div className="space-y-4">
                <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Duração do Pagamento</Label>
                <RadioGroup value={months.toString()} onValueChange={(v) => setMonths(parseInt(v))} className="grid grid-cols-4 gap-2">
                  {durationOptions.map((m) => (
                    <Label key={m} htmlFor={`m-${m}`} className="flex items-center justify-center h-12 rounded-xl border-2 cursor-pointer transition-all [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/5 [&:has([data-state=checked])]:text-primary">
                      <RadioGroupItem value={m.toString()} id={`m-${m}`} className="sr-only" />
                      <span className="text-xs font-black">{m}M</span>
                    </Label>
                  ))}
                </RadioGroup>
              </div>
            </div>
            
            <div className="bg-primary p-7 rounded-[2.5rem] text-white shadow-xl shadow-primary/20">
              <div className="flex items-center gap-2 mb-1">
                <Calendar className="h-4 w-4 opacity-70" />
                <span className="text-[10px] font-black uppercase opacity-80 tracking-widest">Prestações Mensais</span>
              </div>
              <p className="text-3xl font-black">{formatCurrency(monthlyPayment)}</p>
              <p className="text-[9px] mt-3 font-bold uppercase opacity-60">Parcelamento direto sem juros bancários</p>
            </div>

            <div className="space-y-3">
              <Button className="w-full h-16 bg-primary hover:bg-primary/90 text-lg font-black rounded-2xl uppercase shadow-xl shadow-primary/20" onClick={handleRequestProposal} disabled={isSubmitting || isOwner}>
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Solicitar Compra"}
              </Button>
              {allowNegotiation && !isOwner && (
                <Button variant="ghost" className="w-full text-accent h-10 font-black text-[10px] uppercase tracking-widest hover:bg-accent/5" onClick={() => setView('negotiate')}>Sugerir outro valor total</Button>
              )}
            </div>
          </>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
            <div className="space-y-4">
              <div className="h-14 w-14 bg-accent/10 rounded-2xl flex items-center justify-center">
                <MessageCircle className="h-7 w-7 text-accent" />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-black text-slate-900 uppercase">Fazer Oferta</h4>
                <p className="text-xs text-slate-500 font-medium">Sugira um valor que considere justo para este imóvel.</p>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sua Oferta (AOA)</Label>
              <Input type="number" className="h-16 text-2xl font-black rounded-2xl bg-slate-50 border-none px-6 focus:ring-accent" placeholder="0" value={counterProposal} onChange={(e) => setCounterProposal(e.target.value)} />
            </div>
            <Button className="w-full bg-accent hover:bg-accent/90 h-16 text-lg font-black rounded-2xl uppercase shadow-xl shadow-accent/20" onClick={handleSendCounterProposal} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Enviar Proposta"}
            </Button>
            <p className="text-[9px] text-center text-slate-400 font-bold uppercase">A polasp irá mediar a sua contraproposta com o proprietário.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
