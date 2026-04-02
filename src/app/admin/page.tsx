
"use client";

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
  PauseCircle
} from 'lucide-react';
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminPanel() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  const profileRef = useMemoFirebase(() => user ? doc(db, 'user_profiles', user.uid) : null, [db, user]);
  const { data: profile, isLoading: isProfileLoading } = useDoc(profileRef);

  const inquiriesQuery = useMemoFirebase(() => query(collection(db, 'inqueritos'), orderBy('dataCriacao', 'desc')), [db]);
  const { data: inquiries, isLoading: isInquiriesLoading } = useCollection(inquiriesQuery);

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
      // Quando concluído, o imóvel é marcado como vendido e retirado da plataforma (isPublished = false)
      updateDocumentNonBlocking(doc(db, 'public_imoveis', imovelId), { 
        status: 'vendido', 
        isPublished: false,
        updatedAt: new Date().toISOString()
      });
    }
  };

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
        <Loader2 className="h-10 w-10 text-red-600 animate-spin" />
        <p className="text-slate-500 font-bold italic">Acedendo à consola...</p>
      </div>
    );
  }

  if (!profile?.isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4 bg-slate-50">
        <AlertTriangle className="h-16 w-16 text-red-500" />
        <h1 className="text-2xl font-black uppercase tracking-tighter">Acesso Negado</h1>
        <p className="text-slate-500 max-w-sm">Este terminal é restrito à equipa LarAngola.</p>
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
              <h1 className="text-xs md:text-sm font-black uppercase tracking-widest text-slate-900">LarAngola <span className="text-red-600">Business</span></h1>
              <p className="text-[8px] md:text-[10px] text-slate-400 uppercase font-bold">Terminal de Mediação</p>
            </div>
          </div>
          <Button asChild variant="ghost" className="text-slate-500 hover:text-red-600 rounded-xl gap-2 font-bold text-[10px] uppercase">
            <Link href="/"><LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Sair do Painel</span></Link>
          </Button>
        </div>
      </header>

      <main className="container px-4 mx-auto pt-8 md:pt-10">
        <div className="max-w-6xl mx-auto space-y-8 md:space-y-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-1">
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-slate-900">Processos</h2>
              <p className="text-slate-500 text-xs md:text-sm">Intermediação ativa após aceitação do vendedor.</p>
            </div>
            <div className="flex gap-2 md:gap-4 w-full md:w-auto">
              <div className="flex-1 md:flex-none bg-white border border-slate-200 px-4 md:px-6 py-3 md:py-4 rounded-2xl text-center shadow-sm">
                <p className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Total</p>
                <p className="text-xl md:text-2xl font-black text-slate-900">{inquiries?.length || 0}</p>
              </div>
              <div className="flex-1 md:flex-none bg-emerald-50 border border-emerald-100 px-4 md:px-6 py-3 md:py-4 rounded-2xl text-center shadow-sm">
                <p className="text-[8px] md:text-[10px] font-black text-emerald-600 uppercase tracking-widest">Prontos</p>
                <p className="text-xl md:text-2xl font-black text-emerald-600">{inquiries?.filter(i => i.status === 'Aceite').length || 0}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {isInquiriesLoading ? (
              <div className="py-24 flex flex-col items-center justify-center gap-4 border-2 border-dashed border-slate-200 rounded-[3rem] bg-white">
                <Loader2 className="h-10 w-10 animate-spin text-red-600" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">Sincronizando...</p>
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
                            {/* Vendedor */}
                            <div className="bg-emerald-50/30 border border-emerald-100 rounded-2xl md:rounded-[2rem] p-5 md:p-8 space-y-4 md:space-y-6">
                              <div className="flex items-center justify-between">
                                <span className="font-black text-[9px] uppercase tracking-widest text-emerald-600">Proprietário</span>
                                <UserCircle className="h-4 w-4 md:h-5 md:w-5 text-emerald-600" />
                              </div>
                              <p className="text-base md:text-xl font-bold text-slate-900 truncate">{inq.vendedorNome}</p>
                              <div className="pt-2">
                                {contactMap[inq.vendedorId] ? (
                                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700 gap-2 h-12 md:h-14 rounded-xl md:rounded-2xl text-xs md:text-sm font-black" asChild>
                                    <a href={`tel:${contactMap[inq.vendedorId]}`}><Phone className="h-4 w-4" /> {contactMap[inq.vendedorId]}</a>
                                  </Button>
                                ) : (
                                  <Button 
                                    variant="outline" 
                                    className="w-full h-12 md:h-14 rounded-xl md:rounded-2xl border-emerald-200 text-emerald-600 hover:bg-emerald-50 font-black uppercase text-[10px] tracking-widest" 
                                    onClick={() => fetchContact(inq.vendedorId)}
                                    disabled={fetchingIds.has(inq.vendedorId)}
                                  >
                                    {fetchingIds.has(inq.vendedorId) ? <Loader2 className="h-4 w-4 animate-spin" /> : "Ver Contacto"}
                                  </Button>
                                )}
                              </div>
                            </div>

                            {/* Comprador */}
                            <div className="bg-blue-50/30 border border-blue-100 rounded-2xl md:rounded-[2rem] p-5 md:p-8 space-y-4 md:space-y-6">
                              <div className="flex items-center justify-between">
                                <span className="font-black text-[9px] uppercase tracking-widest text-blue-600">Interessado</span>
                                <UserCircle className="h-4 w-4 md:h-5 md:w-5 text-blue-600" />
                              </div>
                              <p className="text-base md:text-xl font-bold text-slate-900 truncate">{inq.compradorNome}</p>
                              <div className="pt-2">
                                {contactMap[inq.compradorId] ? (
                                  <Button className="w-full bg-blue-600 hover:bg-blue-700 gap-2 h-12 md:h-14 rounded-xl md:rounded-2xl text-xs md:text-sm font-black" asChild>
                                    <a href={`tel:${contactMap[inq.compradorId]}`}><Phone className="h-4 w-4" /> {contactMap[inq.compradorId]}</a>
                                  </Button>
                                ) : (
                                  <Button 
                                    variant="outline" 
                                    className="w-full h-12 md:h-14 rounded-xl md:rounded-2xl border-blue-200 text-blue-600 hover:bg-blue-50 font-black uppercase text-[10px] tracking-widest" 
                                    onClick={() => fetchContact(inq.compradorId)}
                                    disabled={fetchingIds.has(inq.compradorId)}
                                  >
                                    {fetchingIds.has(inq.compradorId) ? <Loader2 className="h-4 w-4 animate-spin" /> : "Ver Contacto"}
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-slate-100 p-8 rounded-[2rem] text-center space-y-3">
                            <PauseCircle className="h-10 w-10 mx-auto text-slate-300" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Aguardando decisão do vendedor</p>
                            <p className="text-[8px] text-slate-400 uppercase">A mediação LarAngola só inicia após aceitação da simulação.</p>
                          </div>
                        )}
                      </div>

                      <div className="lg:w-80 flex flex-col gap-3 md:gap-4 justify-center border-t lg:border-t-0 lg:border-l border-slate-100 pt-6 lg:pt-0 lg:pl-10">
                        <p className="text-[9px] font-black uppercase text-slate-400 mb-2 text-center tracking-widest">Ações de Gestão</p>
                        <Button 
                          onClick={() => handleStatusChange(inq.id, inq.imovelId, 'Validando')} 
                          className="bg-red-600 hover:bg-red-700 text-white rounded-xl md:rounded-[1.5rem] h-14 md:h-16 font-black gap-2 md:gap-3 shadow-lg shadow-red-900/20 text-xs md:text-sm uppercase tracking-widest"
                          disabled={!isReadyForAdmin || inq.status === 'Validando' || inq.status === 'Concluido'}
                        >
                          <Clock className="h-4 w-4 md:h-5 md:w-5" /> Validar Documento
                        </Button>
                        <Button 
                          onClick={() => handleStatusChange(inq.id, inq.imovelId, 'Concluido')} 
                          variant="outline"
                          className="border-slate-300 text-slate-900 hover:bg-slate-900 hover:text-white rounded-xl md:rounded-[1.5rem] h-14 md:h-16 font-black gap-2 md:gap-3 transition-all text-xs md:text-sm uppercase tracking-widest"
                          disabled={!isReadyForAdmin || inq.status === 'Concluido'}
                        >
                          <CheckCircle className="h-4 w-4 md:h-5 md:w-5" /> Finalizar Venda
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })
            ) : (
              <div className="py-32 text-center space-y-6 bg-white rounded-[3rem] border-2 border-dashed border-slate-200 p-6">
                <ShieldCheck className="h-16 w-16 mx-auto text-slate-100" />
                <div className="space-y-1">
                  <h2 className="text-xl font-black uppercase text-slate-300">Sem Processos Ativos</h2>
                  <p className="text-slate-400 text-xs">Aguardando propostas de interessados.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
