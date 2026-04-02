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
  ShieldCheck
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
    // Atualiza o inquérito
    updateDocumentNonBlocking(doc(db, 'inqueritos', inquiryId), { status: newStatus });
    
    // Se for validando ou concluído, o imóvel muda de estado para não aparecer nos outros
    if (newStatus === 'Validando') {
      updateDocumentNonBlocking(doc(db, 'public_imoveis', imovelId), { status: 'negociacao' });
    } else if (newStatus === 'Concluido') {
      updateDocumentNonBlocking(doc(db, 'public_imoveis', imovelId), { status: 'vendido', isPublished: false });
    }
  };

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
        <Loader2 className="h-10 w-10 text-red-600 animate-spin" />
        <p className="text-slate-500 font-bold italic">Acedendo à consola de segurança...</p>
      </div>
    );
  }

  if (!profile?.isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4 bg-slate-50">
        <AlertTriangle className="h-16 w-16 text-red-500" />
        <h1 className="text-2xl font-black uppercase tracking-tighter">Acesso Negado</h1>
        <p className="text-slate-500 max-w-sm">Este terminal é restrito à equipa de mediação LarAngola.</p>
        <Button asChild variant="outline" className="rounded-xl"><Link href="/">Voltar ao Início</Link></Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-20">
      {/* Admin Header - Clean & Professional */}
      <header className="border-b bg-white border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="container px-4 mx-auto h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 bg-red-600 rounded-lg flex items-center justify-center shadow-md">
              <ShieldAlert className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-black uppercase tracking-widest text-slate-900">LarAngola <span className="text-red-600">Business</span></h1>
              <p className="text-[10px] text-slate-400 uppercase font-bold">Terminal de Intermediação</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" className="text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl gap-2 font-bold text-xs uppercase">
              <Link href="/"><LogOut className="h-4 w-4" /> Sair do Painel</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="container px-4 mx-auto pt-10">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-1">
              <h2 className="text-4xl font-black uppercase tracking-tighter text-slate-900">Processos de Mediação</h2>
              <p className="text-slate-500 text-sm">Validando documentação e conectando proprietários.</p>
            </div>
            <div className="flex gap-4">
              <div className="bg-white border border-slate-200 px-6 py-4 rounded-2xl text-center shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ativos</p>
                <p className="text-2xl font-black text-slate-900">{inquiries?.length || 0}</p>
              </div>
              <div className="bg-red-50 border border-red-100 px-6 py-4 rounded-2xl text-center shadow-sm">
                <p className="text-[10px] font-black text-red-600 uppercase tracking-widest">Pendentes</p>
                <p className="text-2xl font-black text-red-600">{inquiries?.filter(i => i.status === 'Novo').length || 0}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {isInquiriesLoading ? (
              <div className="py-24 flex flex-col items-center justify-center gap-4 border-2 border-dashed border-slate-200 rounded-[3rem] bg-white">
                <Loader2 className="h-10 w-10 animate-spin text-red-600" />
                <p className="text-xs font-black uppercase tracking-widest text-slate-300">Sincronizando processos...</p>
              </div>
            ) : inquiries && inquiries.length > 0 ? (
              inquiries.map((inq) => (
                <Card key={inq.id} className="rounded-[2.5rem] border-slate-200 shadow-xl overflow-hidden bg-white border-l-8 border-l-red-600">
                  <div className="p-8 flex flex-col lg:flex-row gap-10">
                    <div className="flex-1 space-y-8">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <p className="text-[10px] font-black text-red-600 uppercase tracking-[0.3em]">Ref: {inq.imovelId.slice(0, 8)}</p>
                          <h3 className="text-2xl font-black flex items-center gap-3 uppercase text-slate-900">
                            <Building2 className="h-6 w-6 text-red-600" /> {inq.imovelTitle}
                          </h3>
                        </div>
                        <Badge className={`
                          px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest
                          ${inq.status === 'Aceite' ? 'bg-emerald-500 text-white' : 
                            inq.status === 'Validando' ? 'bg-blue-600 text-white' : 
                            inq.status === 'Concluido' ? 'bg-slate-900 text-white' : 'bg-red-100 text-red-600'}
                        `}>
                          {inq.status}
                        </Badge>
                      </div>
                      
                      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 border-dashed flex gap-4">
                        <MessageSquare className="h-6 w-6 text-slate-300 shrink-0" />
                        <p className="text-sm italic text-slate-600 leading-relaxed">"{inq.mensagem}"</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Vendedor */}
                        <div className="bg-slate-50 border border-slate-200 rounded-[2rem] p-8 space-y-6">
                          <div className="flex items-center justify-between">
                            <span className="font-black text-[10px] uppercase tracking-widest text-slate-400">Proprietário</span>
                            <UserCircle className="h-5 w-5 text-red-600" />
                          </div>
                          <p className="text-xl font-bold text-slate-900">{inq.vendedorNome}</p>
                          <div className="pt-2">
                            {contactMap[inq.vendedorId] ? (
                              <Button className="w-full bg-emerald-600 hover:bg-emerald-700 gap-3 h-14 rounded-2xl text-sm font-black shadow-lg shadow-emerald-900/10" asChild>
                                <a href={`tel:${contactMap[inq.vendedorId]}`}><Phone className="h-5 w-5" /> Ligar: {contactMap[inq.vendedorId]}</a>
                              </Button>
                            ) : (
                              <Button 
                                variant="outline" 
                                className="w-full h-14 rounded-2xl border-slate-300 text-slate-600 hover:bg-slate-100 font-black uppercase text-xs tracking-widest" 
                                onClick={() => fetchContact(inq.vendedorId)}
                                disabled={fetchingIds.has(inq.vendedorId)}
                              >
                                {fetchingIds.has(inq.vendedorId) ? <Loader2 className="h-5 w-5 animate-spin" /> : "Ver Contacto Seguro"}
                              </Button>
                            )}
                          </div>
                        </div>

                        {/* Comprador */}
                        <div className="bg-slate-50 border border-slate-200 rounded-[2rem] p-8 space-y-6">
                          <div className="flex items-center justify-between">
                            <span className="font-black text-[10px] uppercase tracking-widest text-slate-400">Interessado</span>
                            <UserCircle className="h-5 w-5 text-blue-600" />
                          </div>
                          <p className="text-xl font-bold text-slate-900">{inq.compradorNome}</p>
                          <div className="pt-2">
                            {contactMap[inq.compradorId] ? (
                              <Button className="w-full bg-blue-600 hover:bg-blue-700 gap-3 h-14 rounded-2xl text-sm font-black shadow-lg shadow-blue-900/10" asChild>
                                <a href={`tel:${contactMap[inq.compradorId]}`}><Phone className="h-5 w-5" /> Ligar: {contactMap[inq.compradorId]}</a>
                              </Button>
                            ) : (
                              <Button 
                                variant="outline" 
                                className="w-full h-14 rounded-2xl border-slate-300 text-slate-600 hover:bg-slate-100 font-black uppercase text-xs tracking-widest" 
                                onClick={() => fetchContact(inq.compradorId)}
                                disabled={fetchingIds.has(inq.compradorId)}
                              >
                                {fetchingIds.has(inq.compradorId) ? <Loader2 className="h-5 w-5 animate-spin" /> : "Ver Contacto Seguro"}
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="lg:w-80 flex flex-col gap-4 justify-center border-t lg:border-t-0 lg:border-l border-slate-100 pt-8 lg:pt-0 lg:pl-10">
                      <p className="text-[10px] font-black uppercase text-slate-400 mb-2 text-center tracking-[0.4em]">Gestão Documental</p>
                      <Button 
                        onClick={() => handleStatusChange(inq.id, inq.imovelId, 'Validando')} 
                        className="bg-red-600 hover:bg-red-700 text-white rounded-[1.5rem] h-16 font-black gap-3 shadow-lg shadow-red-900/20 text-sm uppercase tracking-widest"
                        disabled={inq.status === 'Validando' || inq.status === 'Concluido'}
                      >
                        <Clock className="h-5 w-5" /> Validar Terreno
                      </Button>
                      <Button 
                        onClick={() => handleStatusChange(inq.id, inq.imovelId, 'Concluido')} 
                        variant="outline"
                        className="border-slate-300 text-slate-900 hover:bg-slate-900 hover:text-white rounded-[1.5rem] h-16 font-black gap-3 transition-all text-sm uppercase tracking-widest"
                        disabled={inq.status === 'Concluido'}
                      >
                        <CheckCircle className="h-5 w-5" /> Finalizar Venda
                      </Button>
                      <div className="grid grid-cols-1 gap-2 mt-4 text-center">
                        <p className="text-[9px] text-slate-400 font-bold">O imóvel ficará inativo para o público ao iniciar a validação.</p>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <div className="py-40 text-center space-y-6 bg-white rounded-[4rem] border-2 border-dashed border-slate-200">
                <ShieldCheck className="h-20 w-20 mx-auto text-slate-100" />
                <div className="space-y-2">
                  <h2 className="text-2xl font-black uppercase text-slate-300">Sem Processos Ativos</h2>
                  <p className="text-slate-400 text-sm">Aguardando que proprietários aceitem propostas.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
