
"use client";

import { useState } from 'react';
import { Property } from '@/types/property';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Loader2, Lock, Key, Info, Wallet } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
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
  
  const { price, sellerId, status, paymentTerms } = property;
  const isOwner = user?.uid === sellerId;
  const isAvailable = status === 'disponivel';
  
  const profileRef = useMemoFirebase(() => user ? doc(db, 'user_profiles', user.uid) : null, [db, user]);
  const { data: profile } = useDoc(profileRef);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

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
    const msg = `SOLICITAÇÃO DE ARRENDAMENTO: Tenho interesse em arrendar este imóvel por ${formatCurrency(price)}/mês. Aceito as condições de pagamento adiantado de ${paymentTerms?.paymentFrequency || '1 mês'}. Gostaria de agendar uma visita e validar documentos.`;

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

    setTimeout(() => { 
      setIsSubmitting(false); 
      setIsSubmitted(true); 
      toast({ title: "Pedido Enviado", description: "O proprietário será notificado." });
    }, 1000);
  };

  if (!isAvailable) {
    return (
      <Card className="border-orange-200 bg-orange-50 rounded-[2rem] p-8 text-center space-y-4 shadow-xl">
        <Lock className="h-10 w-10 text-orange-500 mx-auto" />
        <h3 className="text-lg font-black text-orange-800 uppercase">Indisponível</h3>
        <p className="text-xs text-orange-700 font-bold">Este imóvel já foi arrendado ou retirado pelo proprietário.</p>
      </Card>
    );
  }

  if (isSubmitted) {
    return (
      <Card className="border-emerald-500 bg-emerald-50 rounded-[2rem] p-8 text-center space-y-4 shadow-2xl">
        <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="h-10 w-10 text-emerald-500" />
        </div>
        <h3 className="text-xl font-black text-emerald-700 uppercase">Interesse Registado!</h3>
        <p className="text-xs text-emerald-600 font-bold">A nossa equipa polasp irá mediar o contacto para garantir um contrato seguro.</p>
        <Button variant="outline" className="w-full h-12 rounded-xl border-emerald-200 text-emerald-700 font-black uppercase text-[10px]" onClick={() => setIsSubmitted(false)}>Novo Pedido</Button>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-2xl rounded-[2.5rem] bg-white overflow-hidden">
      <CardHeader className="p-8 bg-blue-50/50">
        <CardTitle className="text-sm font-black uppercase flex items-center gap-2 text-slate-800">
          <Key className="h-4 w-4 text-blue-600" />
          Condições de Arrendamento
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-8 space-y-8">
        <div className="space-y-6">
          <div className="bg-blue-50 p-6 rounded-[2rem] border border-blue-100">
            <span className="text-[10px] font-black uppercase text-blue-600 mb-1 block">Renda Mensal</span>
            <p className="text-3xl font-black text-blue-900">{formatCurrency(price)}</p>
            <div className="mt-4 pt-4 border-t border-blue-100 flex items-center justify-between">
              <span className="text-[10px] font-black text-blue-400 uppercase">Adiantamento</span>
              <span className="text-xs font-bold text-blue-700 flex items-center gap-1"><Wallet className="h-3 w-3" /> {paymentTerms?.paymentFrequency || '1 mês'}</span>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-start gap-3 bg-slate-50 p-4 rounded-xl">
              <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                Este proprietário solicita o pagamento de <strong>{paymentTerms?.paymentFrequency || '1 mês'}</strong> no ato do contrato.
              </p>
            </div>
            <Button className="w-full h-16 bg-blue-600 hover:bg-blue-700 text-white text-base font-black rounded-2xl uppercase shadow-xl shadow-blue-900/20" onClick={handleRequestRental} disabled={isSubmitting || isOwner}>
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Solicitar Arrendamento"}
            </Button>
            {isOwner && (
              <p className="text-[10px] text-center text-red-500 font-bold uppercase tracking-tighter">É proprietário deste anúncio</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
