
"use client";

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShieldAlert, Users, Phone, Loader2, Search, CheckCircle, Clock, Building2, UserCircle } from 'lucide-react';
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

  useEffect(() => {
    if (!isUserLoading && !isProfileLoading && profile && !profile.isAdmin) {
      router.push('/');
    }
  }, [profile, isUserLoading, isProfileLoading, router]);

  const fetchContact = async (userId: string) => {
    if (contactMap[userId]) return;
    const d = await getDoc(doc(db, 'user_profiles', userId));
    if (d.exists()) {
      setContactMap(prev => ({ ...prev, [userId]: d.data().numeroTelefone }));
    }
  };

  const handleStatusChange = (id: string, newStatus: string) => {
    updateDocumentNonBlocking(doc(db, 'inqueritos', id), { status: newStatus });
  };

  if (isUserLoading || isProfileLoading || isInquiriesLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-muted-foreground">Acedendo ao Painel Restrito...</p>
      </div>
    );
  }

  if (!profile?.isAdmin) return null;

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      <Navbar />
      <main className="container px-4 mx-auto pt-10">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div className="space-y-2">
              <Badge className="bg-red-500 gap-1 text-[10px] uppercase font-black"><ShieldAlert className="h-3 w-3" /> Acesso Administrador</Badge>
              <h1 className="text-4xl font-black font-headline text-primary uppercase tracking-tighter">Gestão de Intermediação</h1>
              <p className="text-muted-foreground">Medie contactos e valide documentação de processos em curso.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {inquiries && inquiries.length > 0 ? (
              inquiries.map((inq) => (
                <Card key={inq.id} className="rounded-3xl border-none shadow-sm overflow-hidden bg-white">
                  <div className="p-6 md:p-8 flex flex-col lg:flex-row gap-8">
                    <div className="flex-1 space-y-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <p className="text-xs font-black text-muted-foreground uppercase tracking-widest">Imóvel</p>
                          <h3 className="text-xl font-bold flex items-center gap-2"><Building2 className="h-4 w-4 text-primary" /> {inq.imovelTitle}</h3>
                        </div>
                        <Badge className={inq.status === 'Aceite' ? 'bg-green-500' : 'bg-blue-500'}>{inq.status}</Badge>
                      </div>
                      
                      <div className="bg-muted/30 p-4 rounded-2xl border border-dashed">
                        <p className="text-sm italic text-muted-foreground">"{inq.mensagem}"</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white border rounded-2xl p-4 space-y-3">
                          <div className="flex items-center gap-2 text-primary">
                            <UserCircle className="h-5 w-5" />
                            <span className="font-bold text-sm">Vendedor</span>
                          </div>
                          <p className="text-lg font-black">{inq.vendedorNome || 'Carregando...'}</p>
                          {contactMap[inq.vendedorId] ? (
                            <Button className="w-full bg-green-600 gap-2 h-10 rounded-xl" asChild>
                              <a href={`tel:${contactMap[inq.vendedorId]}`}><Phone className="h-4 w-4" /> {contactMap[inq.vendedorId]}</a>
                            </Button>
                          ) : (
                            <Button variant="outline" className="w-full h-10 rounded-xl border-primary text-primary" onClick={() => fetchContact(inq.vendedorId)}>Ver Contacto</Button>
                          )}
                        </div>

                        <div className="bg-white border rounded-2xl p-4 space-y-3">
                          <div className="flex items-center gap-2 text-blue-600">
                            <UserCircle className="h-5 w-5" />
                            <span className="font-bold text-sm">Comprador</span>
                          </div>
                          <p className="text-lg font-black">{inq.compradorNome || 'Carregando...'}</p>
                          {contactMap[inq.compradorId] ? (
                            <Button className="w-full bg-blue-600 gap-2 h-10 rounded-xl" asChild>
                              <a href={`tel:${contactMap[inq.compradorId]}`}><Phone className="h-4 w-4" /> {contactMap[inq.compradorId]}</a>
                            </Button>
                          ) : (
                            <Button variant="outline" className="w-full h-10 rounded-xl border-blue-600 text-blue-600" onClick={() => fetchContact(inq.compradorId)}>Ver Contacto</Button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="lg:w-64 flex flex-col gap-2 justify-center border-t lg:border-t-0 lg:border-l pt-6 lg:pt-0 lg:pl-8">
                      <p className="text-[10px] font-black uppercase text-muted-foreground mb-2 text-center">Ações ADM</p>
                      <Button onClick={() => handleStatusChange(inq.id, 'Validando')} className="bg-blue-500 hover:bg-blue-600 rounded-xl h-11 gap-2">
                        <Clock className="h-4 w-4" /> Marcar Validando
                      </Button>
                      <Button onClick={() => handleStatusChange(inq.id, 'Concluido')} className="bg-green-600 hover:bg-green-700 rounded-xl h-11 gap-2">
                        <CheckCircle className="h-4 w-4" /> Finalizar Processo
                      </Button>
                      <Button variant="outline" className="rounded-xl h-11">Arquivar</Button>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <div className="py-32 text-center space-y-4 bg-white rounded-[3rem] border-2 border-dashed">
                <Users className="h-16 w-16 mx-auto text-muted-foreground opacity-20" />
                <h2 className="text-xl font-bold">Nenhum processo pendente</h2>
                <p className="text-muted-foreground">Tudo em dia com as negociações da plataforma.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
