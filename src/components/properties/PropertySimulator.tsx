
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
  
  const { paymentTerms, price, allowNegotiation, sellerId } = property;
  const isOwner = user?.uid === sellerId;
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
    if (isOwner) {
      toast({ title: "Ação Inválida", variant: "destructive" });
      return;
    }

    if (!user || !profile) {
      router.push('/login');
      return;
    }

    setIsSubmitting(true);
    
    addDocumentNonBlocking(collection(db, 'inqueritos'), {
      compradorId: user.uid,
      compradorNome: profile.nome,
      vendedorId: property.sellerId,
      vendedorNome: property.sellerName,
      imovelId: property.id,
      imovelTitle: property.title,
      mensagem: `Simulação: Entrada de ${formatCurrency(downPayment)} e ${months} parcelas de ${formatCurrency(monthlyPayment)}.`,
      dataCriacao: new Date().toISOString(),
      status: 'Novo',
      tipo: 'Simulação'
    });

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      toast({ title: "Proposta Enviada!", description: "O LarAngola irá mediar o contacto." });
    }, 1500);
  };

  const handleSendCounterProposal = () => {
    if (isOwner || !user || !profile) return;
    
    setIsSubmitting(true);

    addDocumentNonBlocking(collection(db, 'inqueritos'), {
      compradorId: user.uid,
      compradorNome: profile.nome,
      vendedorId: property.sellerId,
      vendedorNome: property.sellerName,
      imovelId: property.id,
      imovelTitle: property.title,
      mensagem: `Contraproposta sugerida: ${formatCurrency(Number(counterProposal))}.`,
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

  if (isSubmitted) {
    return (
      <Card className="border-green-500 bg-green-50 shadow-2xl rounded-[2.5rem] sticky top-24">
        <CardContent className="p-10 text-center space-y-6">
          <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto" />
          <h3 className="text-2xl font-black text-green-700">Enviado com Sucesso!</h3>
          <p className="text-xs text-green-600 font-medium">O Administrador irá mediar este processo para garantir a sua segurança.</p>
          <Button variant="outline" className="w-full h-12 rounded-xl font-bold" onClick={() => setIsSubmitted(false)}>Fazer outra simulação</Button>
        </CardContent>
      </Card>
    );
  }

  const durationOptions = [3, 6, 12, 24, 36, 48, 60].filter(m => m <= (paymentTerms?.maxDurationMonths || 0));

  return (
    <Card className="border-none shadow-2xl sticky top-24 overflow-hidden rounded-[2.5rem] bg-white">
      <CardHeader className={cn("py-8", view === 'simulate' ? "bg-primary/5" : "bg-accent/5")}>
        <div className="flex items-center justify-between">
          <CardTitle className={cn("flex items-center gap-2 text-lg font-black uppercase", view === 'simulate' ? "text-primary" : "text-accent")}>
            {view === 'negotiate' && <Button variant="ghost" size="icon" onClick={() => setView('simulate')}><ArrowLeft className="h-4 w-4" /></Button>}
            {view === 'simulate' ? <Calculator className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
            {view === 'simulate' ? "Simulador" : "Negociar"}
          </CardTitle>
        </div>
      </CardHeader>
      
      <CardContent className="p-8 space-y-8">
        {view === 'simulate' ? (
          <>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <Label className="text-xs font-black text-muted-foreground uppercase tracking-widest">Entrada</Label>
                <span className="text-primary font-black text-xl">{formatCurrency(downPayment)}</span>
              </div>
              <Slider value={[downPayment]} min={minDownPaymentValue} max={price * 0.9} step={100000} onValueChange={(vals) => setDownPayment(vals[0])} />
            </div>

            <div className="space-y-4">
              <Label className="text-xs font-black text-muted-foreground uppercase tracking-widest">Meses</Label>
              <RadioGroup value={months.toString()} onValueChange={(v) => setMonths(parseInt(v))} className="grid grid-cols-4 gap-2">
                {durationOptions.map((m) => (
                  <Label key={m} htmlFor={`m-${m}`} className="flex flex-col items-center justify-center h-12 rounded-xl border-2 border-muted cursor-pointer transition-all peer-data-[state=checked]:border-primary">
                    <RadioGroupItem value={m.toString()} id={`m-${m}`} className="sr-only" />
                    <span className="text-xs font-black">{m}M</span>
                  </Label>
                ))}
              </RadioGroup>
            </div>

            <div className="bg-primary p-6 rounded-[2rem] text-white shadow-xl shadow-primary/20">
              <span className="text-[10px] font-black uppercase opacity-80">Mensalidade</span>
              <p className="text-2xl font-black">{formatCurrency(monthlyPayment)}</p>
            </div>

            <Button className="w-full h-14 bg-primary text-lg font-black rounded-2xl shadow-xl" onClick={handleRequestProposal} disabled={isSubmitting || isOwner}>
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Solicitar Contacto"}
            </Button>

            {allowNegotiation && !isOwner && (
              <Button variant="outline" className="w-full border-accent text-accent h-12 font-black rounded-2xl text-xs uppercase" onClick={() => setView('negotiate')}>Sugerir Valor</Button>
            )}
          </>
        ) : (
          <div className="space-y-8">
            <div className="space-y-4">
              <Label className="text-xs font-black text-muted-foreground uppercase tracking-widest">Contraproposta (AOA)</Label>
              <Input type="number" className="h-16 text-2xl font-black rounded-[1.5rem] shadow-inner" value={counterProposal} onChange={(e) => setCounterProposal(e.target.value)} />
            </div>
            <Button className="w-full bg-accent h-14 text-lg font-black rounded-2xl shadow-xl" onClick={handleSendCounterProposal} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Enviar Contraproposta"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
