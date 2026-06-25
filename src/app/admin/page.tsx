
"use client";

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { 
  ShieldAlert, 
  Users, 
  Phone, 
  Loader2, 
  CheckCircle, 
  Clock, 
  Building2, 
  UserCircle, 
  MessageSquare, 
  AlertTriangle,
  LogOut,
  ArrowLeft,
  LayoutDashboard,
  ShieldCheck,
  PauseCircle,
  CreditCard,
  UserCheck,
  XCircle
} from 'lucide-react';
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc, getDoc, where } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from '@/hooks/use-toast';

export default function AdminPanel() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  const profileRef = useMemoFirebase(() => user ? doc(db, 'user_profiles', user.uid) : null, [db, user]);
  const { data: profile, isLoading: isProfileLoading } = useDoc(profileRef);

  // Inquéritos
  const inquiriesQuery = useMemoFirebase(() => query(collection(db, 'inqueritos'), orderBy('dataCriacao', 'desc')), [db]);
  const { data: inquiries, isLoading: isInquiriesLoading } = useCollection(inquiriesQuery);

  // Pagamentos Pendentes
  const pendingPaymentsQuery = useMemoFirebase(() => query(collection(db, 'user_profiles'), where('paymentStatus', '==', 'pending')), [db]);
  const { data: pendingUsers, isLoading: isPaymentsLoading } = useCollection(pendingPaymentsQuery);

  const [contactMap, setContactMap] = useState<Record<string, string>>({});
  const [fetchingIds, setFetchingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isUserLoading && !isProfileLoading && profile && !profile.isAdmin) {
      router.push('/');
    }
  }, [profile, isUserLoading, isProfileLoading, router]);

  const fetchContact = async (userId: string) => {
    if (contactMap[userId] || fetchingIds.has(userId)) return;
    
    setFetchingIds(prev => new Set(prev).add(userId));
    try {
      const d = await getDoc(doc(db, 'user_profiles', userId));
      if (d.exists()) {
        setContactMap(prev => ({ ...prev, [userId]: d.data().numeroTelefone }));
      }
    } catch (e) {
      console.error("Erro ao buscar contacto", e);
    } finally {
      setFetchingIds(prev => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    }
  };

  const handleStatusChange = (inquiryId: string, imovelId: string, newStatus: string) => {
    updateDocumentNonBlocking(doc(db, 'inqueritos', inquiryId), { status: newStatus });
    
    if (newStatus === 'Validando') {
      updateDocumentNonBlocking(doc(db, 'public_imoveis', imovelId), { status: 'negociacao' });
    } else if (newStatus === 'Concluido') {
      updateDocumentNonBlocking(doc(db, 'public_imoveis', imovelId), { 
        status: 'arrendado', 
        isPublished: false,
        updatedAt: new Date().toISOString()
      });
    }
  };

  const handleApprovePayment = (userId: string) => {
    updateDocumentNonBlocking(doc(db, 'user_profiles', userId), {
      hasPaidFee: true,
      paymentStatus: 'approved'
    });
    toast({ title: "Pagamento Aprovado", description: "O utilizador agora tem acesso ilimitado." });
  };

  const handleRejectPayment = (userId: string) => {
    updateDocumentNonBlocking(doc(db, 'user_profiles', userId), {
      hasPaidFee: false,
      paymentStatus: 'rejected'
    });
    toast({ variant: "destructive", title: "Pagamento Rejeitado", description: "O utilizador verá o erro e terá de solicitar novamente." });
  };

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
        <Loader2 className="h-10 w-10 text-red-600 animate-spin" />
        <div className="text-center space-y-1">
          <p className="text-sm font-black uppercase tracking-widest text-slate-900">polasp</p>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">a carregar...</p>
        </div>
      </div>
    );
  }

  if (!profile?.isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4 bg-slate-50">
        <AlertTriangle className="h-16 w-16 text-red-500" />
        <h1 className="text-2xl font-black uppercase tracking-tighter">Acesso Negado</h1>
        <p className="text-slate-500 max-w-sm">Este terminal é restrito à equipa polasp.</p>
        <Button asChild variant="outline" className="rounded-xl"><Link href="/">Voltar</Link></Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-20">
      <header className="border-b bg-white border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="container px-4 mx-auto h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="h-9 w-9 md:h-10 md:w-10 bg-red-600 rounded-lg flex items-center justify-center shadow-md shrink-0">
              <ShieldAlert className="h-5 w-5 md:h-6 md:w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xs md:text-sm font-black uppercase tracking-widest text-slate-900">polasp <span className="text-red-600">Business</span></h1>
              <p className="text-[8px] md:text-[10px] text-slate-400 uppercase font-bold">Terminal de Mediação</p>
            </div>
          </div>
          <Button asChild variant="ghost" className="text-slate-500 hover:text-red-600 rounded-xl gap-2 font-bold text-[10px] uppercase">
            <Link href="/"><LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Sair do Painel</span></Link>
          </Button>
        </div>
      </header>

      <main className="container px-4 mx-auto pt-8 md:pt-10">
        <div className="max-w-6xl mx-auto space-y-8">
          <Tabs defaultValue="processes" className="space-y-8">
            <TabsList className="bg-white border rounded-2xl h-16 p-2 gap-2 shadow-sm">
              <TabsTrigger value="processes" className="rounded-xl data-[state=active]:bg-red-600 data-[state=active]:text-white font-black uppercase text-[10px] tracking-widest px-8 flex items-center gap-2">
                <LayoutDashboard className="h-4 w-4" /> Processos
              </TabsTrigger>
              <TabsTrigger value="payments" className="rounded-xl data-[state=active]:bg-red-600 data-[state=active]:text-white font-black uppercase text-[10px] tracking-widest px-8 flex items-center gap-2">
                <CreditCard className="h-4 w-4" /> Pagamentos {pendingUsers && pendingUsers.length > 0 && <Badge className="bg-white text-red-600 ml-2">{pendingUsers.length}</Badge>}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="processes" className="space-y-8">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="space-y-1">
                  <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-slate-900">Processos de Mediação</h2>
                  <p className="text-slate-500 text-xs md:text-sm">Intermediação ativa após aceitação do proprietário.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {isInquiriesLoading ? (
                  <div className="py-24 flex flex-col items-center justify-center gap-4 border-2 border-dashed border-slate-200 rounded-[3rem] bg-white">
                    <Loader2 className="h-10 w-10 animate-spin text-red-600" />
                    <div className="text-center space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-900">polasp</p>
                      <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">a carregar...</p>
                    </div>
                  </div>
                ) : inquiries && inquiries.length > 0 ? (
                  inquiries.map((inq) => {
                    const isReadyForAdmin = inq.status === 'Aceite' || inq.status === 'Validando' || inq.status === 'Concluido';
                    
                    return (
                      <Card key={inq.id} className={`rounded-[2rem] md:rounded-[2.5rem] border-slate-200 shadow-lg overflow-hidden bg-white border-l-[6px] md:border-l-8 ${isReadyForAdmin ? 'border-l-emerald-500' : 'border-l-slate-300 opacity-80'}`}>
                        <div className="p-6 md:p-8 flex flex-col lg:flex-row gap-8 lg:gap-10">
                          <div className="flex-1 space-y-6 md:space-y-8">
                            <div className="flex justify-between items-start gap-4">
                              <div className="space-y-1 min-w-0">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest truncate">Ref: {inq.imovelId.slice(0, 8)}</p>
                                <h3 className="text-lg md:text-2xl font-black flex items-center gap-2 md:gap-3 uppercase text-slate-900 truncate">
                                  <Building2 className="h-5 w-5 md:h-6 md:w-6 text-red-600 shrink-0" /> {inq.imovelTitle}
                                </h3>
                              </div>
                              <Badge className={`
                                px-3 md:px-4 py-1 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-widest whitespace-nowrap
                                ${inq.status === 'Aceite' ? 'bg-emerald-500 text-white' : 
                                  inq.status === 'Validando' ? 'bg-blue-600 text-white' : 
                                  inq.status === 'Concluido' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-400'}
                              `}>
                                {inq.status}
                              </Badge>
                            </div>
                            
                            <div className="bg-slate-50 p-4 md:p-6 rounded-2xl border border-slate-200 border-dashed flex gap-3 md:gap-4">
                              <MessageSquare className="h-5 w-5 md:h-6 md:w-6 text-slate-300 shrink-0" />
                              <p className="text-xs md:text-sm font-bold text-slate-700 whitespace-pre-line leading-relaxed">{inq.mensagem}</p>
                            </div>

                            {isReadyForAdmin ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 animate-in fade-in slide-in-from-bottom-2">
                                <div className="bg-emerald-50/30 border border-emerald-100 rounded-2xl md:rounded-[2rem] p-5 md:p-8 space-y-4 md:space-y-6">
                                  <div className="flex items-center justify-between">
                                    <span className="font-black text-[9px] uppercase tracking-widest text-emerald-600">Proprietário</span>
                                    <UserCircle className="h-4 w-4 md:h-5 w-5 text-emerald-600" />
                                  </div>
                                  <p className="text-base md:text-xl font-bold text-slate-900 truncate">{inq.vendedorNome}</p>
                                  <div className="pt-2">
                                    {contactMap[inq.vendedorId] ? (
                                      <Button className="w-full bg-emerald-600 hover:bg-emerald-700 gap-2 h-12 md:h-14 rounded-xl md:rounded-2xl text-xs md:text-sm font-black" asChild>
                                        <a href={`tel:${contactMap[inq.vendedorId]}`}><Phone className="h-4 w-4" /> {contactMap[inq.vendedorId]}</a>
                                      </Button>
                                    ) : (
                                      <Button variant="outline" className="w-full h-12 md:h-14 rounded-xl md:rounded-2xl border-emerald-200 text-emerald-600 hover:bg-emerald-50 font-black uppercase text-[10px] tracking-widest" onClick={() => fetchContact(inq.vendedorId)} disabled={fetchingIds.has(inq.vendedorId)}>
                                        {fetchingIds.has(inq.vendedorId) ? <Loader2 className="h-4 w-4 animate-spin" /> : "Ver Contacto"}
                                      </Button>
                                    )}
                                  </div>
                                </div>

                                <div className="bg-blue-50/30 border border-blue-100 rounded-2xl md:rounded-[2rem] p-5 md:p-8 space-y-4 md:space-y-6">
                                  <div className="flex items-center justify-between">
                                    <span className="font-black text-[9px] uppercase tracking-widest text-blue-600">Interessado</span>
                                    <UserCircle className="h-4 w-4 md:h-5 w-5 text-blue-600" />
                                  </div>
                                  <p className="text-base md:text-xl font-bold text-slate-900 truncate">{inq.compradorNome}</p>
                                  <div className="pt-2">
                                    {contactMap[inq.compradorId] ? (
                                      <Button className="w-full bg-blue-600 hover:bg-blue-700 gap-2 h-12 md:h-14 rounded-xl md:rounded-2xl text-xs md:text-sm font-black" asChild>
                                        <a href={`tel:${contactMap[inq.compradorId]}`}><Phone className="h-4 w-4" /> {contactMap[inq.compradorId]}</a>
                                      </Button>
                                    ) : (
                                      <Button variant="outline" className="w-full h-12 md:h-14 rounded-xl md:rounded-2xl border-blue-200 text-blue-600 hover:bg-blue-50 font-black uppercase text-[10px] tracking-widest" onClick={() => fetchContact(inq.compradorId)} disabled={fetchingIds.has(inq.compradorId)}>
                                        {fetchingIds.has(inq.compradorId) ? <Loader2 className="h-4 w-4 animate-spin" /> : "Ver Contacto"}
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="bg-slate-100 p-8 rounded-[2rem] text-center space-y-3">
                                <PauseCircle className="h-10 w-10 mx-auto text-slate-300" />
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Aguardando decisão do proprietário</p>
                              </div>
                            )}
                          </div>

                          <div className="lg:w-80 flex flex-col gap-3 md:gap-4 justify-center border-t lg:border-t-0 lg:border-l border-slate-100 pt-6 lg:pt-0 lg:pl-10">
                            <p className="text-[9px] font-black uppercase text-slate-400 mb-2 text-center tracking-widest">Ações</p>
                            <Button 
                              onClick={() => handleStatusChange(inq.id, inq.imovelId, 'Validando')} 
                              className="bg-red-600 hover:bg-red-700 text-white rounded-xl md:rounded-[1.5rem] h-14 md:h-16 font-black gap-2 md:gap-3 text-xs md:text-sm uppercase"
                              disabled={!isReadyForAdmin || inq.status === 'Validando' || inq.status === 'Concluido'}
                            >
                              <ShieldCheck className="h-4 w-4 md:h-5 w-5" /> Validar Documentos
                            </Button>
                            <Button 
                              onClick={() => handleStatusChange(inq.id, inq.imovelId, 'Concluido')} 
                              variant="outline"
                              className="border-slate-300 text-slate-900 rounded-xl md:rounded-[1.5rem] h-14 md:h-16 font-black gap-2 md:gap-3 text-xs md:text-sm uppercase"
                              disabled={!isReadyForAdmin || inq.status === 'Concluido'}
                            >
                              <CheckCircle className="h-4 w-4 md:h-5 w-5" /> Finalizar Contrato
                            </Button>
                          </div>
                        </div>
                      </Card>
                    );
                  })
                ) : (
                  <div className="py-32 text-center space-y-6 bg-white rounded-[3rem] border-2 border-dashed border-slate-200 p-6">
                    <PauseCircle className="h-16 w-16 mx-auto text-slate-100" />
                    <h2 className="text-xl font-black uppercase text-slate-300">Sem Processos Ativos</h2>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="payments" className="space-y-8">
              <div className="space-y-1">
                <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-slate-900">Validar Taxas</h2>
                <p className="text-slate-500 text-xs md:text-sm">Aprovação de pagamentos via Express (500 Kz).</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {isPaymentsLoading ? (
                  <div className="col-span-full py-24 flex flex-col items-center justify-center gap-3">
                    <Loader2 className="h-10 w-10 animate-spin text-red-600" />
                    <div className="text-center">
                      <p className="text-sm font-black uppercase tracking-widest text-slate-900">polasp</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">a carregar...</p>
                    </div>
                  </div>
                ) : pendingUsers && pendingUsers.length > 0 ? (
                  pendingUsers.map((u) => (
                    <Card key={u.id} className="rounded-[2rem] p-8 border-slate-200 shadow-lg bg-white space-y-6">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 bg-slate-100 rounded-2xl flex items-center justify-center">
                            <UserCircle className="h-6 w-6 text-slate-400" />
                          </div>
                          <div>
                            <p className="font-black text-slate-900 text-lg">{u.nome}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{u.numeroTelefone}</p>
                          </div>
                        </div>
                        <Badge className="bg-orange-100 text-orange-600 border-none font-black uppercase text-[8px] tracking-widest px-3">Pendente</Badge>
                      </div>

                      <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex items-center justify-between">
                        <div>
                          <p className="text-[9px] font-black text-blue-400 uppercase">Ref. do Pagamento</p>
                          <p className="font-black text-blue-700">{u.paymentCode}</p>
                        </div>
                        <p className="text-xl font-black text-blue-800">500 Kz</p>
                      </div>

                      <div className="flex gap-3">
                        <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 h-12 rounded-xl font-black uppercase text-[10px]" onClick={() => handleApprovePayment(u.id)}>
                          <UserCheck className="h-4 w-4 mr-2" /> Aprovar Taxa
                        </Button>
                        <Button variant="outline" className="flex-1 text-red-600 border-red-200 hover:bg-red-50 h-12 rounded-xl font-black uppercase text-[10px]" onClick={() => handleRejectPayment(u.id)}>
                          <XCircle className="h-4 w-4 mr-2" /> Rejeitar
                        </Button>
                      </div>
                    </Card>
                  ))
                ) : (
                  <div className="col-span-full py-24 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-200">
                    <CreditCard className="h-16 w-16 mx-auto text-slate-100 mb-4" />
                    <p className="text-xl font-black uppercase text-slate-300">Sem Pagamentos Pendentes</p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
