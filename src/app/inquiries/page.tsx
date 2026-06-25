
"use client";

import { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Loader2, ChevronLeft, Calendar, ArrowRight, Building2, User, Phone, Info } from 'lucide-react';
import Link from 'next/link';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, or, doc, getDoc } from 'firebase/firestore';

export default function InquiriesPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const [contactMap, setContactMap] = useState<Record<string, string>>({});
  const [fetchingIds, setFetchingIds] = useState<Set<string>>(new Set());

  const inquiriesQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(db, 'inqueritos'),
      or(
        where('compradorId', '==', user.uid),
        where('vendedorId', '==', user.uid)
      )
    );
  }, [db, user]);

  const { data: inquiries, isLoading } = useCollection(inquiriesQuery);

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

  if (isUserLoading || isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-muted/30">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <div className="text-center">
          <p className="text-sm font-black uppercase tracking-widest text-primary">polasp</p>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">a carregar...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-4">
        <div className="bg-muted p-8 rounded-full">
          <MessageCircle className="h-12 w-12 text-muted-foreground" />
        </div>
        <h1 className="text-2xl font-bold text-center">Inicie sessão para ver as suas propostas</h1>
        <Button asChild className="rounded-xl px-8 h-12"><Link href="/login">Ir para Login</Link></Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 pb-24">
      <Navbar />
      
      <main className="container px-4 mx-auto pt-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="space-y-2 text-center md:text-left">
            <Button asChild variant="ghost" className="pl-0 text-muted-foreground hover:text-primary gap-1 mb-2">
              <Link href="/profile"><ChevronLeft className="h-4 w-4" /> Voltar ao Perfil</Link>
            </Button>
            <h1 className="text-3xl font-black font-headline text-primary uppercase tracking-tighter">Negociações</h1>
            <p className="text-muted-foreground font-medium">Lista de interessados e propostas para mediação segura.</p>
          </div>

          <div className="space-y-6">
            {inquiries && inquiries.length > 0 ? (
              inquiries.map((inq) => {
                const isSeller = inq.vendedorId === user.uid;
                const targetUserId = isSeller ? inq.compradorId : inq.vendedorId;
                const targetUserName = isSeller ? inq.compradorNome : inq.vendedorNome;
                
                return (
                  <Card key={inq.id} className="rounded-[2rem] border-none shadow-lg overflow-hidden bg-white">
                    <div className={`h-2 w-full ${isSeller ? 'bg-orange-500' : 'bg-blue-600'}`} />
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1 min-w-0">
                          <Badge variant="secondary" className="mb-2 bg-muted text-muted-foreground text-[9px] uppercase font-black">
                            {isSeller ? 'Interesse Recebido' : 'Interesse Enviado'}
                          </Badge>
                          <CardTitle className="text-lg md:text-xl flex items-center gap-2 truncate text-slate-900">
                            <Building2 className="h-4 w-4 text-primary shrink-0" />
                            {inq.imovelTitle}
                          </CardTitle>
                        </div>
                        <Badge className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-[10px] font-black uppercase whitespace-nowrap">
                          {inq.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="bg-slate-50 p-5 rounded-2xl border border-dashed border-slate-200">
                        <div className="flex items-center gap-2 mb-3">
                          <Info className="h-4 w-4 text-primary" />
                          <span className="text-[10px] font-black uppercase text-slate-400">Mensagem de Interesse</span>
                        </div>
                        <p className="text-sm font-bold text-slate-700 whitespace-pre-line leading-relaxed">
                          {inq.mensagem}
                        </p>
                      </div>

                      <div className="bg-primary/5 border border-primary/10 p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                              {isSeller ? 'Interessado' : 'Proprietário'}
                            </p>
                            <p className="font-black text-slate-900">{targetUserName}</p>
                          </div>
                        </div>

                        {contactMap[targetUserId] ? (
                          <Button asChild className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 h-12 rounded-xl font-black gap-2">
                            <a href={`tel:${contactMap[targetUserId]}`}>
                              <Phone className="h-4 w-4" /> {contactMap[targetUserId]}
                            </a>
                          </Button>
                        ) : (
                          <Button 
                            variant="outline" 
                            className="w-full sm:w-auto h-12 rounded-xl font-black text-[10px] uppercase tracking-widest border-primary/20 text-primary"
                            onClick={() => fetchContact(targetUserId)}
                            disabled={fetchingIds.has(targetUserId)}
                          >
                            {fetchingIds.has(targetUserId) ? <Loader2 className="h-4 w-4 animate-spin" /> : "Ver Contacto"}
                          </Button>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-2">
                        <div className="flex items-center gap-2 text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                          <Calendar className="h-3 w-3" />
                          {new Date(inq.dataCriacao).toLocaleDateString('pt-AO')}
                        </div>
                        
                        <Button asChild variant="ghost" className="w-full sm:w-auto text-primary font-black gap-2 h-12 rounded-xl">
                          <Link href={`/property-detail?id=${inq.imovelId}`}>
                            Ver Imóvel <ArrowRight className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <div className="py-24 text-center space-y-6 bg-white rounded-[3rem] border-2 border-dashed border-muted shadow-sm p-8">
                <div className="h-20 w-20 bg-muted rounded-3xl flex items-center justify-center mx-auto">
                  <MessageCircle className="h-10 w-10 text-muted-foreground" />
                </div>
                <div className="space-y-2 max-w-sm mx-auto">
                  <h3 className="text-xl font-black uppercase tracking-tighter">Sem conversas ativas</h3>
                  <p className="text-muted-foreground text-sm font-medium">Quando demonstrar interesse num imóvel ou alguém demonstrar interesse no seu, aparecerá aqui.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
