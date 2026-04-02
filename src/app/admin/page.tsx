
"use client";

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShieldAlert, Users, Phone, Loader2, CheckCircle, Clock, Building2, UserCircle, MessageSquare, AlertTriangle } from 'lucide-react';
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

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
        <p className="text-muted-foreground font-bold">Verificando credenciais ADM...</p>
      </div>
    );
  }

  if (!profile?.isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4">
        <AlertTriangle className="h-16 w-16 text-red-500" />
        <h1 className="text-2xl font-black">Acesso Restrito</h1>
        <p className="text-muted-foreground max-w-md">Esta área é exclusiva para a equipa de mediação do LarAngola. Se é um administrador, certifique-se de que a flag isAdmin está ativa no seu perfil.</p>
        <Button onClick={() => router.push('/')}>Voltar ao Início</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      <Navbar />
      <main className="container px-4 mx-auto pt-10">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div className="space-y-2">
              <Badge className="bg-red-600 gap-1 text-[10px] uppercase font-black px-3 py-1 shadow-lg shadow-red-200">
                <ShieldAlert className="h-3 w-3" /> Intermediário Oficial
              </Badge>
              <h1 className="text-4xl font-black font-headline text-primary uppercase tracking-tighter">Gestão de Negócios</h1>
              <p className="text-muted-foreground">Central de mediação documental e contacto entre utilizadores.</p>
            </div>
            <div className="bg-white p-4 rounded-2xl shadow-sm border flex gap-6">
              <div className="text-center">
                <p className="text-[10px] font-black text-muted-foreground uppercase">Ativos</p>
                <p className="text-2xl font-black">{inquiries?.length || 0}</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] font-black text-muted-foreground uppercase">Pendentes</p>
                <p className="text-2xl font-black text-orange-500">{inquiries?.filter(i => i.status === 'Novo').length || 0}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {isInquiriesLoading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm font-bold text-muted-foreground">Sincronizando processos...</p>
              </div>
            ) : inquiries && inquiries.length > 0 ? (
              inquiries.map((inq) => (
                <Card key={inq.id} className="rounded-3xl border-none shadow-sm overflow-hidden bg-white hover:shadow-xl transition-shadow border-l-8 border-l-primary">
                  <div className="p-6 md:p-8 flex flex-col lg:flex-row gap-8">
                    <div className="flex-1 space-y-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Referência do Imóvel</p>
                          <h3 className="text-xl font-bold flex items-center gap-2"><Building2 className="h-5 w-5 text-primary" /> {inq.imovelTitle}</h3>
                        </div>
                        <Badge className={
                          inq.status === 'Aceite' ? 'bg-green-500' : 
                          inq.status === 'Validando' ? 'bg-blue-500' : 
                          inq.status === 'Concluido' ? 'bg-black' : 'bg-orange-500'
                        }>
                          {inq.status}
                        </Badge>
                      </div>
                      
                      <div className="bg-muted/30 p-5 rounded-2xl border border-dashed flex gap-3">
                        <MessageSquare className="h-5 w-5 text-muted-foreground shrink-0 mt-1" />
                        <p className="text-sm italic text-muted-foreground">"{inq.mensagem}"</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Vendedor */}
                        <div className="bg-white border rounded-[2rem] p-6 space-y-4 shadow-inner">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-primary">
                              <UserCircle className="h-5 w-5" />
                              <span className="font-black text-xs uppercase tracking-widest">Vendedor</span>
                            </div>
                            <Badge variant="outline" className="text-[10px]">Proprietário</Badge>
                          </div>
                          <p className="text-lg font-black">{inq.vendedorNome}</p>
                          {contactMap[inq.vendedorId] ? (
                            <Button className="w-full bg-green-600 hover:bg-green-700 gap-2 h-12 rounded-xl text-sm font-bold shadow-lg shadow-green-100" asChild>
                              <a href={`tel:${contactMap[inq.vendedorId]}`}><Phone className="h-4 w-4" /> Ligar: {contactMap[inq.vendedorId]}</a>
                            </Button>
                          ) : (
                            <Button 
                              variant="outline" 
                              className="w-full h-12 rounded-xl border-primary text-primary hover:bg-primary/5 font-bold" 
                              onClick={() => fetchContact(inq.vendedorId)}
                              disabled={fetchingIds.has(inq.vendedorId)}
                            >
                              {fetchingIds.has(inq.vendedorId) ? <Loader2 className="h-4 w-4 animate-spin" /> : "Ver Contacto Privado"}
                            </Button>
                          )}
                        </div>

                        {/* Comprador */}
                        <div className="bg-white border rounded-[2rem] p-6 space-y-4 shadow-inner">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-blue-600">
                              <UserCircle className="h-5 w-5" />
                              <span className="font-black text-xs uppercase tracking-widest">Comprador</span>
                            </div>
                            <Badge variant="outline" className="text-[10px]">Interessado</Badge>
                          </div>
                          <p className="text-lg font-black">{inq.compradorNome}</p>
                          {contactMap[inq.compradorId] ? (
                            <Button className="w-full bg-blue-600 hover:bg-blue-700 gap-2 h-12 rounded-xl text-sm font-bold shadow-lg shadow-blue-100" asChild>
                              <a href={`tel:${contactMap[inq.compradorId]}`}><Phone className="h-4 w-4" /> Ligar: {contactMap[inq.compradorId]}</a>
                            </Button>
                          ) : (
                            <Button 
                              variant="outline" 
                              className="w-full h-12 rounded-xl border-blue-600 text-blue-600 hover:bg-blue-50 font-bold" 
                              onClick={() => fetchContact(inq.compradorId)}
                              disabled={fetchingIds.has(inq.compradorId)}
                            >
                              {fetchingIds.has(inq.compradorId) ? <Loader2 className="h-4 w-4 animate-spin" /> : "Ver Contacto Privado"}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="lg:w-72 flex flex-col gap-3 justify-center border-t lg:border-t-0 lg:border-l pt-6 lg:pt-0 lg:pl-8">
                      <p className="text-[10px] font-black uppercase text-muted-foreground mb-2 text-center tracking-[0.3em]">Ações de Mediação</p>
                      <Button 
                        onClick={() => handleStatusChange(inq.id, 'Validando')} 
                        className="bg-blue-500 hover:bg-blue-600 text-white rounded-2xl h-14 font-black gap-2 shadow-lg shadow-blue-100"
                        disabled={inq.status === 'Validando'}
                      >
                        <Clock className="h-5 w-5" /> Validar Documentos
                      </Button>
                      <Button 
                        onClick={() => handleStatusChange(inq.id, 'Concluido')} 
                        className="bg-green-600 hover:bg-green-700 text-white rounded-2xl h-14 font-black gap-2 shadow-lg shadow-green-100"
                        disabled={inq.status === 'Concluido'}
                      >
                        <CheckCircle className="h-5 w-5" /> Finalizar Venda
                      </Button>
                      <div className="grid grid-cols-2 gap-2 mt-4">
                        <Button variant="ghost" className="text-[10px] font-bold uppercase rounded-xl border">Recusar</Button>
                        <Button variant="ghost" className="text-[10px] font-bold uppercase rounded-xl border">Arquivar</Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <div className="py-32 text-center space-y-4 bg-white rounded-[3rem] border-2 border-dashed">
                <Users className="h-16 w-16 mx-auto text-muted-foreground opacity-20" />
                <h2 className="text-xl font-bold">Nenhum processo em mediação</h2>
                <p className="text-muted-foreground">Tudo em dia com as negociações da plataforma.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
