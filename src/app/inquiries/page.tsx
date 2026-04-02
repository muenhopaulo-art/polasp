"use client";

import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Loader2, ChevronLeft, Calendar, ArrowRight, Building2, User, CheckCircle, Clock, ShieldCheck, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useUser, useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, where, or, doc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';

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

  const handleAccept = (inquiryId: string, imovelId: string) => {
    // Aceita a proposta
    updateDocumentNonBlocking(doc(db, 'inqueritos', inquiryId), {
      status: 'Aceite'
    });
    
    // Marca o imóvel como em negociação para sair da montra pública
    updateDocumentNonBlocking(doc(db, 'public_imoveis', imovelId), {
      status: 'negociacao'
    });

    toast({
      title: "Proposta Aceite",
      description: "O imóvel foi retirado da montra pública para negociação exclusiva.",
    });
  };

  const handleReject = (inquiryId: string) => {
    updateDocumentNonBlocking(doc(db, 'inqueritos', inquiryId), {
      status: 'Recusado'
    });
    toast({
      title: "Proposta Recusada",
      description: "A proposta foi marcada como recusada.",
      variant: "destructive"
    });
  };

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
            <h1 className="text-3xl font-black font-headline text-primary uppercase tracking-tighter">Negociações</h1>
            <p className="text-muted-foreground">Acompanhe as propostas enviadas e recebidas.</p>
          </div>

          <div className="space-y-4">
            {inquiries && inquiries.length > 0 ? (
              inquiries.map((inq) => {
                const isSeller = inq.vendedorId === user.uid;
                const isAccepted = inq.status === 'Aceite' || inq.status === 'Validando';
                const isRejected = inq.status === 'Recusado';
                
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
                        <Badge className={
                          inq.status === 'Aceite' ? 'bg-green-500' : 
                          inq.status === 'Validando' ? 'bg-blue-500' : 
                          inq.status === 'Recusado' ? 'bg-red-500' : 'bg-muted text-muted-foreground'
                        }>
                          {inq.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="bg-muted/30 p-4 rounded-xl border italic text-sm text-muted-foreground">
                        "{inq.mensagem}"
                      </div>

                      {isAccepted && !isSeller && (
                        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-start gap-3 animate-in fade-in zoom-in-95">
                          <ShieldCheck className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-blue-800">Intermediação LarAngola Ativa</p>
                            <p className="text-[10px] text-blue-600 leading-relaxed">
                              O vendedor aceitou a sua proposta! A nossa equipa está agora a <strong>validar a documentação do espaço</strong>. 
                              Estimativa de conclusão: 3 a 5 dias úteis.
                            </p>
                          </div>
                        </div>
                      )}

                      {isRejected && !isSeller && (
                        <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-start gap-3">
                          <XCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-red-800">Proposta Recusada</p>
                            <p className="text-[10px] text-red-600 leading-relaxed">
                              Infelizmente o vendedor não aceitou esta proposta.
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(inq.dataCriacao).toLocaleDateString('pt-AO')}
                          </span>
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {isSeller ? `De: ${inq.compradorNome || 'Interessado'}` : `Para: ${inq.vendedorNome || 'Vendedor'}`}
                          </span>
                        </div>
                        
                        <div className="flex gap-2">
                          {isSeller && inq.status === 'Novo' && (
                            <div className="flex gap-2">
                              <Button size="sm" onClick={() => handleAccept(inq.id, inq.imovelId)} className="bg-green-600 hover:bg-green-700 gap-1 rounded-lg h-8">
                                <CheckCircle className="h-3 w-3" /> Aceitar
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleReject(inq.id)} className="text-red-600 border-red-200 hover:bg-red-50 gap-1 rounded-lg h-8">
                                <XCircle className="h-3 w-3" /> Rejeitar
                              </Button>
                            </div>
                          )}
                          <Button asChild variant="link" className="p-0 h-auto text-primary gap-1">
                            <Link href={`/property-detail?id=${inq.imovelId}`}>
                              Ver Imóvel <ArrowRight className="h-3 w-3" />
                            </Link>
                          </Button>
                        </div>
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
