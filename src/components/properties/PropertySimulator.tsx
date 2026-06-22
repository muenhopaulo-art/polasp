
"use client";

import { useState, useMemo, useEffect } from 'react';
import { Property } from '@/types/property';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Loader2, Lock, Key, Info, Wallet, Copy, ShieldAlert, Phone, CreditCard, LogIn, XCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useUser, useFirestore, useDoc, useMemoFirebase, addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, doc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import Link from 'next/link';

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
  const [showPaymentGuide, setShowPaymentGuide] = useState(false);
  const [sellerPhone, setSellerPhone] = useState<string | null>(null);
  const [loadingPhone, setLoadingPhone] = useState(false);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', maximumFractionDigits: 0 }).format(value);
  };

  const generatePaymentCode = () => {
    const prefix = "POLASP";
    const idPart = user ? user.uid.slice(-4).toUpperCase() : Math.random().toString(36).substring(7).toUpperCase();
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}-${idPart}-${randomPart}`;
  };

  const activePaymentCode = useMemo(() => {
    if (profile?.paymentCode) return profile.paymentCode;
    return generatePaymentCode();
  }, [profile?.paymentCode, user?.uid, showPaymentGuide]);

  // Se o pagamento for aprovado e ainda não carregámos o telefone, tentamos carregar
  useEffect(() => {
    if (profile?.hasPaidFee && !sellerPhone && !loadingPhone && !isOwner) {
      handleFetchSellerContact();
    }
  }, [profile?.hasPaidFee]);

  const handleFetchSellerContact = async () => {
    setLoadingPhone(true);
    try {
      const sellerProfileDoc = await getDoc(doc(db, 'user_profiles', sellerId));
      if (sellerProfileDoc.exists()) {
        setSellerPhone(sellerProfileDoc.data().numeroTelefone);
      }
    } catch (e) {
      toast({ title: "Erro", description: "Não foi possível obter o contacto.", variant: "destructive" });
    } finally {
      setLoadingPhone(false);
    }
  };

  const handleRequestRental = () => {
    if (!user) {
      setShowPaymentGuide(true);
      return;
    }

    if (!profile?.hasPaidFee && !isOwner) {
      setShowPaymentGuide(true);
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
      handleFetchSellerContact();
    }, 1000);
  };

  const handleNotifyPayment = () => {
    if (!user) {
      toast({ title: "Identificação Necessária", description: "Por favor, entre na sua conta para que possamos validar o seu pagamento." });
      router.push('/login');
      return;
    }
    
    updateDocumentNonBlocking(doc(db, 'user_profiles', user.uid), {
      paymentStatus: 'pending',
      paymentCode: activePaymentCode
    });
    
    toast({
      title: "Pagamento em Validação",
      description: "Estamos validando o seu pagamento, o contacto do proprietário será exibido assim que o processo terminar, 1 min no máximo.",
    });
  };

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: "Copiado!", description: "Texto copiado para a área de transferência." });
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

  const isPending = profile?.paymentStatus === 'pending';
  const isRejected = profile?.paymentStatus === 'rejected';

  return (
    <div className="space-y-6">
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

            {sellerPhone ? (
              <div className="bg-emerald-50 p-6 rounded-[2rem] border border-emerald-100 space-y-4 animate-in fade-in zoom-in-95">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-emerald-600 rounded-full flex items-center justify-center">
                    <Phone className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Contacto Directo</p>
                    <p className="text-xl font-black text-slate-900">{sellerPhone}</p>
                  </div>
                </div>
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700 h-14 rounded-xl font-black uppercase text-xs" asChild>
                  <a href={`tel:${sellerPhone}`}>Ligar Agora</a>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start gap-3 bg-slate-50 p-4 rounded-xl">
                  <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                    Para sua segurança, a polasp verifica a documentação antes de facultar o contacto directo.
                  </p>
                </div>
                
                <Button 
                  className="w-full h-16 bg-blue-600 hover:bg-blue-700 text-white text-base font-black rounded-2xl uppercase shadow-xl shadow-blue-900/20" 
                  onClick={handleRequestRental} 
                  disabled={isSubmitting || isSubmitted || isPending}
                >
                  {isPending ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin" /> Validando...
                    </span>
                  ) : isSubmitting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : isSubmitted ? (
                    "Pedido Enviado"
                  ) : (
                    "Solicitar Arrendamento"
                  )}
                </Button>
                
                {isPending && (
                  <p className="text-[10px] text-center text-blue-600 font-black uppercase animate-pulse">
                    Validando pagamento (máximo 1 min)
                  </p>
                )}
              </div>
            )}

            {isOwner && (
              <p className="text-[10px] text-center text-red-500 font-bold uppercase tracking-tighter">É proprietário deste anúncio</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={showPaymentGuide} onOpenChange={setShowPaymentGuide}>
        <DialogContent className="rounded-[2.5rem] p-0 overflow-hidden border-none max-w-md">
          <div className="bg-blue-600 p-8 text-white text-center space-y-2">
            <div className="bg-white/20 h-16 w-16 rounded-3xl flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
              <CreditCard className="h-8 w-8 text-white" />
            </div>
            <DialogTitle className="text-2xl font-black uppercase tracking-tighter text-white">Guia de Pagamento</DialogTitle>
            <DialogDescription className="text-blue-100 font-medium">
              Taxa única para acesso ilimitado aos imóveis na nossa plataforma.
            </DialogDescription>
          </div>
          
          <div className="p-8 space-y-6">
            {isRejected && (
              <div className="bg-red-50 p-4 rounded-2xl border border-red-100 flex gap-3 animate-in shake-1">
                <XCircle className="h-5 w-5 text-red-600 shrink-0" />
                <p className="text-[11px] text-red-800 font-bold leading-relaxed">
                  O seu pagamento anterior não foi validado. Por favor, verifique se efetuou o pagamento via Express com o código correto e tente notificar novamente.
                </p>
              </div>
            )}

            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 text-center space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Valor a Pagar</p>
              <p className="text-4xl font-black text-slate-900">500 Kz</p>
              <p className="text-[11px] font-bold text-blue-600 pt-2 leading-tight">Esta taxa é cobrada uma única vez. Se clicar noutros anúncios, não lhe será cobrado mais nada.</p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-white border rounded-2xl">
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase">Número Express</p>
                  <p className="font-black text-slate-900">939 282 065</p>
                </div>
                <Button size="icon" variant="ghost" className="rounded-full" onClick={() => copyToClipboard("939282065")}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex justify-between items-center p-4 bg-white border rounded-2xl border-blue-100">
                <div>
                  <p className="text-[9px] font-black text-blue-400 uppercase">Código de Referência</p>
                  <p className="font-black text-blue-700">{activePaymentCode}</p>
                </div>
                <Button size="icon" variant="ghost" className="rounded-full text-blue-600" onClick={() => copyToClipboard(activePaymentCode)}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100 flex gap-3">
              <ShieldAlert className="h-5 w-5 text-orange-600 shrink-0" />
              <p className="text-[11px] text-orange-800 font-bold leading-relaxed">
                Instrução: Faça o pagamento via Express e coloque o código acima na mensagem/referência do pagamento. Assim que aprovado, os dados do proprietário serão exibidos.
              </p>
            </div>

            {!user ? (
              <Button asChild className="w-full h-14 bg-red-600 hover:bg-red-700 font-black rounded-xl uppercase">
                <Link href="/login"><LogIn className="h-4 w-4 mr-2" /> Entrar para Validar Pagamento</Link>
              </Button>
            ) : (
              <div className="space-y-3">
                <Button 
                  className="w-full h-14 bg-blue-600 hover:bg-blue-700 font-black rounded-xl uppercase" 
                  onClick={handleNotifyPayment}
                  disabled={isPending}
                >
                  {isPending ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" /> Validando pagamento (máximo 1 min)
                    </span>
                  ) : "Já Fiz o Pagamento"}
                </Button>
                <p className="text-[9px] text-center text-slate-400 font-bold uppercase">
                  O acesso será libertado após validação do ADM.
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
