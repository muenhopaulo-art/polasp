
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
import { Calculator, Banknote, CalendarCheck, CheckCircle2, Loader2, MessageCircle, ArrowLeft, Send, AlertCircle, ShieldCheck, Lock } from 'lucide-react';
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
    if (isOwner || !isAvailable) {
      toast({ title: "Ação Inválida", variant: "destructive" });
      return;
    }

    if (!user || !profile) {
      router.push('/login');
      return;
    }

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
      toast({ title: "Proposta Enviada!", description: "O LarAngola irá mediar o contacto após aceitação." });
    }, 1500);
  };

  const handleSendCounterProposal = () => {
    if (isOwner || !user || !profile || !isAvailable) return;
    
    setIsSubmitting(true);

    const detailedMessage = `CONTRAPROPOSTA:
- Valor Sugerido: ${formatCurrency(Number(counterProposal))}
- (Aguarda negociação de condições de pagamento)`;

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
      <Card className="border-orange-200 bg-orange-50 shadow-2xl rounded-[2.5rem] sticky top-24 overflow-hidden">
        <div className="bg-orange-500 h-2 w-full" />
        <CardContent className="p-8 md:p-10 text-center space-y-6">
          <div className="h-16 w-16 bg-white rounded-3xl flex items-center justify-center mx-auto shadow-sm">
            <Lock className="h-8 w-8 text-orange-500" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl md:text-2xl font-black text-orange-800 uppercase tracking-tighter">Imóvel Indisponível</h3>
            <p className="text-[10px] md:text-xs text-orange-700 font-bold uppercase tracking-widest leading-relaxed">
              {status === 'negociacao' ? 'Este imóvel encontra-se atualmente em processo de negociação ativa.' : 'Este imóvel já foi vendido e não aceita novas propostas.'}
            </p>
          </div>
          <Button asChild variant="outline" className="w-full h-12 rounded-xl border-orange-300 text-orange-800 hover:bg-orange-100 font-black uppercase text-[10px] tracking-widest">
            <Link href="/properties">Explorar Outros Imóveis</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (isSubmitted) {
    return (
      <Card className="border-green-500 bg-green-50 shadow-2xl rounded-[2.5rem] sticky top-24">
        <CardContent className="p-10 text-center space-y-6">
          <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto" />
          <h3 className="text-2xl font-black text-green-700">Enviado com Sucesso!</h3>
          <p className="text-xs text-green-600 font-medium leading-relaxed">Aguarde que o vendedor aceite a proposta para iniciarmos a mediação LarAngola.</p>
          <Button variant="outline" className="w-full h-12 rounded-xl font-bold" onClick={() => setIsSubmitted(false)}>Nova Simulação</Button>
        </CardContent>
      </Card>
    );
  }

  const durationOptions = [3, 6, 12, 24, 36, 48, 60].filter(m => m <= (paymentTerms?.maxDurationMonths || 0));

  return (
    <Card className="border-none shadow-2xl sticky top-24 overflow-hidden rounded-[2rem] md:rounded-[2.5rem] bg-white">
      <CardHeader className={cn("p-6 md:py-8", view === 'simulate' ? "bg-primary/5" : "bg-accent/5")}>
        <div className="flex items-center justify-between">
          <CardTitle className={cn("flex items-center gap-2 text-sm md:text-lg font-black uppercase tracking-tighter", view === 'simulate' ? "text-primary" : "text-accent")}>
            {view === 'negotiate' && <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setView('simulate')}><ArrowLeft className="h-4 w-4" /></Button>}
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
                <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Entrada Mínima</Label>
                <span className="text-primary font-black text-lg md:text-xl break-all">{formatCurrency(downPayment)}</span>
              </div>
              <Slider value={[downPayment]} min={minDownPaymentValue} max={price * 0.9} step={100000} onValueChange={(vals) => setDownPayment(vals[0])} />
            </div>

            <div className="space-y-4">
              <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Prazo de Pagamento</Label>
              <RadioGroup value={months.toString()} onValueChange={(v) => setMonths(parseInt(v))} className="grid grid-cols-4 gap-2">
                {durationOptions.map((m) => (
                  <Label key={m} htmlFor={`m-${m}`} className="flex flex-col items-center justify-center h-10 md:h-12 rounded-xl border-2 border-muted cursor-pointer transition-all peer-data-[state=checked]:border-primary hover:bg-muted/30">
                    <RadioGroupItem value={m.toString()} id={`m-${m}`} className="sr-only" />
                    <span className="text-[10px] md:text-xs font-black">{m}M</span>
                  </Label>
                ))}
              </RadioGroup>
            </div>

            <div className="bg-primary p-5 md:p-6 rounded-[2rem] text-white shadow-xl shadow-primary/20">
              <span className="text-[9px] font-black uppercase opacity-80 tracking-widest">Mensalidade Estimada</span>
              <p className="text-xl md:text-2xl font-black break-all">{formatCurrency(monthlyPayment)}</p>
            </div>

            <Button className="w-full h-14 bg-primary text-base md:text-lg font-black rounded-2xl shadow-xl active:scale-95 transition-transform" onClick={handleRequestProposal} disabled={isSubmitting || isOwner}>
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Solicitar Intermediação"}
            </Button>

            {allowNegotiation && !isOwner && (
              <Button variant="outline" className="w-full border-accent text-accent h-12 font-black rounded-2xl text-[10px] uppercase tracking-widest" onClick={() => setView('negotiate')}>Sugerir Valor Diferente</Button>
            )}
          </>
        ) : (
          <div className="space-y-8">
            <div className="space-y-4">
              <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Contraproposta (AOA)</Label>
              <Input type="number" className="h-16 text-xl md:text-2xl font-black rounded-[1.5rem] shadow-inner" placeholder="0" value={counterProposal} onChange={(e) => setCounterProposal(e.target.value)} />
            </div>
            <Button className="w-full bg-accent h-14 text-base md:text-lg font-black rounded-2xl shadow-xl active:scale-95 transition-transform" onClick={handleSendCounterProposal} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Enviar Contraproposta"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
