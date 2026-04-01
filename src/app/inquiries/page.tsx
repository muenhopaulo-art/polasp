
"use client";

import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Loader2, ChevronLeft, Calendar, ArrowRight, Building2, User } from 'lucide-react';
import Link from 'next/link';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, or, orderBy } from 'firebase/firestore';

export default function InquiriesPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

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

  if (isUserLoading || isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-muted/30">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-muted-foreground">A carregar as suas propostas...</p>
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
          <div className="space-y-2">
            <Button asChild variant="ghost" className="pl-0 text-muted-foreground hover:text-primary gap-1">
              <Link href="/profile"><ChevronLeft className="h-4 w-4" /> Voltar ao Perfil</Link>
            </Button>
            <h1 className="text-3xl font-black font-headline text-primary uppercase tracking-tighter">Propostas e Mensagens</h1>
            <p className="text-muted-foreground">Acompanhe as suas negociações como comprador ou vendedor.</p>
          </div>

          <div className="space-y-4">
            {inquiries && inquiries.length > 0 ? (
              inquiries.map((inq) => {
                const isSeller = inq.vendedorId === user.uid;
                return (
                  <Card key={inq.id} className="rounded-2xl border-none shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                    <div className={`h-1 w-full ${isSeller ? 'bg-orange-500' : 'bg-blue-500'}`} />
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <Badge variant="outline" className="mb-2">
                            {inq.tipo || 'Interesse'}
                          </Badge>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                            {inq.imovelTitle || 'Imóvel no LarAngola'}
                          </CardTitle>
                        </div>
                        <Badge className={inq.status === 'Novo' ? 'bg-green-500' : 'bg-muted text-muted-foreground'}>
                          {inq.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="bg-muted/30 p-4 rounded-xl border italic text-sm text-muted-foreground">
                        "{inq.mensagem}"
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(inq.dataCriacao).toLocaleDateString('pt-AO')}
                          </span>
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {isSeller ? 'Recebida de Cliente' : 'Enviada ao Vendedor'}
                          </span>
                        </div>
                        <Button asChild variant="link" className="p-0 h-auto text-primary gap-1">
                          <Link href={`/property-detail?id=${inq.imovelId}`}>
                            Ver Imóvel <ArrowRight className="h-3 w-3" />
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <div className="py-24 text-center space-y-6 bg-white rounded-[2.5rem] border-2 border-dashed border-muted shadow-sm">
                <div className="h-20 w-20 bg-muted rounded-3xl flex items-center justify-center mx-auto">
                  <MessageCircle className="h-10 w-10 text-muted-foreground" />
                </div>
                <div className="space-y-2 max-w-sm mx-auto">
                  <h3 className="text-xl font-bold">Sem conversas ativas</h3>
                  <p className="text-muted-foreground text-sm">Quando enviar ou receber uma proposta, ela aparecerá aqui.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
