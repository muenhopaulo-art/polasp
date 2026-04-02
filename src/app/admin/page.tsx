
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
  LayoutDashboard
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

  const handleStatusChange = (id: string, newStatus: string) => {
    updateDocumentNonBlocking(doc(db, 'inqueritos', id), { status: newStatus });
  };

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-muted-foreground font-bold italic">Acedendo à consola de segurança...</p>
      </div>
    );
  }

  if (!profile?.isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4">
        <AlertTriangle className="h-16 w-16 text-red-500" />
        <h1 className="text-2xl font-black uppercase tracking-tighter">Acesso Negado</h1>
        <p className="text-muted-foreground max-w-sm">Este terminal é restrito à equipa de mediação LarAngola.</p>
        <Button asChild variant="outline" className="rounded-xl"><Link href="/">Voltar ao Início</Link></Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white pb-20 selection:bg-red-500 selection:text-white">
      {/* Admin Header - Isolated from main app navigation */}
      <header className="border-b border-white/10 bg-black/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container px-4 mx-auto h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 bg-red-600 rounded-lg flex items-center justify-center shadow-lg shadow-red-900/20">
              <ShieldAlert className="h-6 w-6 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-black uppercase tracking-widest text-white">LarAngola <span className="text-red-500">Business</span></h1>
              <p className="text-[10px] text-white/50 uppercase font-bold">Consola de Mediação Oficial</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" className="text-white/60 hover:text-white hover:bg-white/5 rounded-xl gap-2 font-bold text-xs uppercase">
              <Link href="/"><LogOut className="h-4 w-4" /> Sair do Painel</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="container px-4 mx-auto pt-10">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-1">
              <h2 className="text-4xl font-black font-headline uppercase tracking-tighter">Negociações Ativas</h2>
              <p className="text-white/40 text-sm">Monitorização e validação de processos em tempo real.</p>
            </div>
            <div className="flex gap-4">
              <div className="bg-white/5 border border-white/10 px-6 py-4 rounded-2xl text-center">
                <p className="text-[10px] font-black text-white/30 uppercase tracking-widest">Total</p>
                <p className="text-2xl font-black">{inquiries?.length || 0}</p>
              </div>
              <div className="bg-red-500/10 border border-red-500/20 px-6 py-4 rounded-2xl text-center">
                <p className="text-[10px] font-black text-red-500 uppercase tracking-widest">Pendentes</p>
                <p className="text-2xl font-black text-red-500">{inquiries?.filter(i => i.status === 'Novo').length || 0}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {isInquiriesLoading ? (
              <div className="py-24 flex flex-col items-center justify-center gap-4 border border-white/5 rounded-[3rem] bg-white/[0.02]">
                <Loader2 className="h-10 w-10 animate-spin text-red-500" />
                <p className="text-xs font-black uppercase tracking-widest text-white/30">Sincronizando base de dados...</p>
              </div>
            ) : inquiries && inquiries.length > 0 ? (
              inquiries.map((inq) => (
                <Card key={inq.id} className="rounded-[2.5rem] border-white/10 shadow-2xl overflow-hidden bg-neutral-900 text-white border-l-8 border-l-red-600">
                  <div className="p-8 flex flex-col lg:flex-row gap-10">
                    <div className="flex-1 space-y-8">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <p className="text-[10px] font-black text-red-500 uppercase tracking-[0.3em]">Ref: {inq.imovelId.slice(0, 8)}</p>
                          <h3 className="text-2xl font-black flex items-center gap-3 uppercase"><Building2 className="h-6 w-6 text-red-500" /> {inq.imovelTitle}</h3>
                        </div>
                        <Badge className={`
                          px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest
                          ${inq.status === 'Aceite' ? 'bg-green-600 text-white' : 
                            inq.status === 'Validando' ? 'bg-blue-600 text-white' : 
                            inq.status === 'Concluido' ? 'bg-white text-black' : 'bg-red-600/20 text-red-500'}
                        `}>
                          {inq.status}
                        </Badge>
                      </div>
                      
                      <div className="bg-black/40 p-6 rounded-2xl border border-white/5 border-dashed flex gap-4">
                        <MessageSquare className="h-6 w-6 text-white/20 shrink-0" />
                        <p className="text-sm italic text-white/60 leading-relaxed">"{inq.mensagem}"</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Vendedor */}
                        <div className="bg-white/5 border border-white/10 rounded-[2rem] p-8 space-y-6">
                          <div className="flex items-center justify-between">
                            <span className="font-black text-[10px] uppercase tracking-widest text-white/30">Vendedor</span>
                            <UserCircle className="h-5 w-5 text-red-500" />
                          </div>
                          <p className="text-xl font-bold">{inq.vendedorNome}</p>
                          <div className="pt-2">
                            {contactMap[inq.vendedorId] ? (
                              <Button className="w-full bg-green-600 hover:bg-green-700 gap-3 h-14 rounded-2xl text-sm font-black shadow-lg shadow-green-900/20" asChild>
                                <a href={`tel:${contactMap[inq.vendedorId]}`}><Phone className="h-5 w-5" /> Ligar: {contactMap[inq.vendedorId]}</a>
                              </Button>
                            ) : (
                              <Button 
                                variant="outline" 
                                className="w-full h-14 rounded-2xl border-white/20 text-white hover:bg-white/5 font-black uppercase text-xs tracking-widest" 
                                onClick={() => fetchContact(inq.vendedorId)}
                                disabled={fetchingIds.has(inq.vendedorId)}
                              >
                                {fetchingIds.has(inq.vendedorId) ? <Loader2 className="h-5 w-5 animate-spin" /> : "Ver Contacto Seguro"}
                              </Button>
                            )}
                          </div>
                        </div>

                        {/* Comprador */}
                        <div className="bg-white/5 border border-white/10 rounded-[2rem] p-8 space-y-6">
                          <div className="flex items-center justify-between">
                            <span className="font-black text-[10px] uppercase tracking-widest text-white/30">Comprador</span>
                            <UserCircle className="h-5 w-5 text-blue-500" />
                          </div>
                          <p className="text-xl font-bold">{inq.compradorNome}</p>
                          <div className="pt-2">
                            {contactMap[inq.compradorId] ? (
                              <Button className="w-full bg-blue-600 hover:bg-blue-700 gap-3 h-14 rounded-2xl text-sm font-black shadow-lg shadow-blue-900/20" asChild>
                                <a href={`tel:${contactMap[inq.compradorId]}`}><Phone className="h-5 w-5" /> Ligar: {contactMap[inq.compradorId]}</a>
                              </Button>
                            ) : (
                              <Button 
                                variant="outline" 
                                className="w-full h-14 rounded-2xl border-white/20 text-white hover:bg-white/5 font-black uppercase text-xs tracking-widest" 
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

                    <div className="lg:w-80 flex flex-col gap-4 justify-center border-t lg:border-t-0 lg:border-l border-white/10 pt-8 lg:pt-0 lg:pl-10">
                      <p className="text-[10px] font-black uppercase text-white/30 mb-2 text-center tracking-[0.4em]">Decisão do Administrador</p>
                      <Button 
                        onClick={() => handleStatusChange(inq.id, 'Validando')} 
                        className="bg-red-600 hover:bg-red-700 text-white rounded-[1.5rem] h-16 font-black gap-3 shadow-xl shadow-red-900/30 text-sm uppercase tracking-widest"
                        disabled={inq.status === 'Validando' || inq.status === 'Concluido'}
                      >
                        <Clock className="h-5 w-5" /> Validar Espaço
                      </Button>
                      <Button 
                        onClick={() => handleStatusChange(inq.id, 'Concluido')} 
                        variant="outline"
                        className="border-white/20 text-white hover:bg-white hover:text-black rounded-[1.5rem] h-16 font-black gap-3 transition-all text-sm uppercase tracking-widest"
                        disabled={inq.status === 'Concluido'}
                      >
                        <CheckCircle className="h-5 w-5" /> Finalizar Negócio
                      </Button>
                      <div className="grid grid-cols-1 gap-2 mt-4">
                        <Button variant="ghost" className="text-[9px] font-black uppercase tracking-[0.2em] text-white/40 hover:text-red-500 hover:bg-red-500/5 py-4">Arquivar Processo</Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <div className="py-40 text-center space-y-6 bg-white/[0.02] rounded-[4rem] border-2 border-dashed border-white/10">
                <Users className="h-20 w-20 mx-auto text-white/10" />
                <div className="space-y-2">
                  <h2 className="text-2xl font-black uppercase">Fila de Mediação Vazia</h2>
                  <p className="text-white/40 text-sm">Não existem propostas aguardando intervenção.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
