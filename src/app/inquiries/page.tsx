
"use client";

import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Loader2, ChevronLeft, Calendar, ArrowRight, Building2, User, CheckCircle, Clock, ShieldCheck, XCircle, Info, PhoneCall } from 'lucide-react';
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
    updateDocumentNonBlocking(doc(db, 'inqueritos', inquiryId), {
      status: 'Aceite'
    });
    
    updateDocumentNonBlocking(doc(db, 'public_imoveis', imovelId), {
      status: 'negociacao'
    });

    toast({
      title: "Proposta Aceite",
      description: "A equipa LarAngola foi notificada para iniciar a intermediação.",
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
          <div className="space-y-2 text-center md:text-left">
            <Button asChild variant="ghost" className="pl-0 text-muted-foreground hover:text-primary gap-1 mb-2">
              <Link href="/profile"><ChevronLeft className="h-4 w-4" /> Voltar ao Perfil</Link>
            </Button>
            <h1 className="text-3xl font-black font-headline text-primary uppercase tracking-tighter">Negociações</h1>
            <p className="text-muted-foreground">Transparência total nas propostas enviadas e recebidas.</p>
          </div>

          <div className="space-y-6">
            {inquiries && inquiries.length > 0 ? (
              inquiries.map((inq) => {
                const isSeller = inq.vendedorId === user.uid;
                const isAccepted = inq.status === 'Aceite';
                const isValidated = inq.status === 'Validando';
                const isCompleted = inq.status === 'Concluido';
                const isRejected = inq.status === 'Recusado';
                const isNew = inq.status === 'Novo';
                
                return (
                  <Card key={inq.id} className="rounded-[2rem] border-none shadow-lg overflow-hidden bg-white">
                    <div className={`h-2 w-full ${isSeller ? 'bg-orange-500' : 'bg-blue-600'}`} />
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1 min-w-0">
                          <Badge variant="secondary" className="mb-2 bg-muted text-muted-foreground text-[9px] uppercase font-black">
                            {inq.tipo || 'Interesse'}
                          </Badge>
                          <CardTitle className="text-lg md:text-xl flex items-center gap-2 truncate text-slate-900">
                            <Building2 className="h-4 w-4 text-primary shrink-0" />
                            {inq.imovelTitle}
                          </CardTitle>
                        </div>
                        <Badge className={`
                          px-3 py-1 rounded-full text-[10px] font-black uppercase whitespace-nowrap
                          ${inq.status === 'Aceite' ? 'bg-orange-500 text-white' : 
                            inq.status === 'Validando' ? 'bg-emerald-600 text-white' : 
                            inq.status === 'Concluido' ? 'bg-slate-900 text-white' : 
                            inq.status === 'Recusado' ? 'bg-red-500 text-white' : 'bg-orange-100 text-orange-600'}
                        `}>
                          {inq.status === 'Validando' ? 'Documentação Validada' : inq.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="bg-slate-50 p-5 rounded-2xl border border-dashed border-slate-200">
                        <div className="flex items-center gap-2 mb-3">
                          <Info className="h-4 w-4 text-primary" />
                          <span className="text-[10px] font-black uppercase text-slate-400">Resumo da Simulação</span>
                        </div>
                        <p className="text-sm font-bold text-slate-700 whitespace-pre-line leading-relaxed">
                          {inq.mensagem}
                        </p>
                      </div>

                      {isAccepted && (
                        <div className="bg-blue-50 border border-blue-100 p-5 rounded-2xl flex items-start gap-4 animate-in fade-in zoom-in-95">
                          <Clock className="h-6 w-6 text-blue-600 shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <p className="text-sm font-black text-blue-800 uppercase tracking-tighter">Validação Documental em Curso</p>
                            <p className="text-[11px] text-blue-700 leading-relaxed">
                              {isSeller ? 
                                "Aceitou a proposta! A nossa equipa ADM iniciou o processo de verificação documental do seu imóvel para garantir uma venda segura." : 
                                "O vendedor aceitou! A nossa equipa jurídica está agora a validar a documentação do espaço. Estimativa de conclusão: 1 a 2 dias úteis."
                              }
                            </p>
                          </div>
                        </div>
                      )}

                      {isValidated && (
                        <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-3xl space-y-4 animate-in fade-in slide-in-from-bottom-2">
                          <div className="flex items-start gap-4">
                            <div className="h-10 w-10 bg-emerald-600 rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-emerald-900/20">
                              <ShieldCheck className="h-6 w-6 text-white" />
                            </div>
                            <div className="space-y-1">
                              <p className="text-base font-black text-emerald-800 uppercase tracking-tighter">
                                {isSeller ? "Documentação do Imóvel Aprovada" : "Documentação em Dia"}
                              </p>
                              <p className="text-xs text-emerald-700 font-medium leading-relaxed">
                                {isSeller 
                                  ? "Excelentes notícias! Validámos a documentação do seu imóvel. Está tudo em conformidade para prosseguirmos com a venda segura."
                                  : "Excelentes notícias! Toda a documentação do imóvel foi validada pela nossa equipa jurídica e está em total conformidade para a transação."
                                }
                              </p>
                            </div>
                          </div>
                          <div className="bg-white/60 p-4 rounded-2xl border border-emerald-200/50 flex items-center gap-4">
                            <div className="h-8 w-8 bg-emerald-100 rounded-full flex items-center justify-center animate-pulse">
                              <PhoneCall className="h-4 w-4 text-emerald-600" />
                            </div>
                            <p className="text-[11px] md:text-xs font-bold text-emerald-800 leading-tight">
                              {isSeller
                                ? "O nosso agente de campo irá ligar-lhe em menos de 10 minutos para confirmar o horário da visita técnica ao seu imóvel."
                                : "Um dos nossos agentes de campo irá ligar-lhe nos próximos 10 minutos para agendar a visita técnica ao local."
                              }
                            </p>
                          </div>
                        </div>
                      )}

                      {isCompleted && (
                        <div className="bg-slate-900 p-5 rounded-2xl flex items-start gap-4">
                          <CheckCircle className="h-6 w-6 text-emerald-400 shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <p className="text-sm font-black text-white uppercase tracking-tighter">Negócio Concluído</p>
                            <p className="text-[11px] text-slate-400 leading-relaxed">
                              A venda foi finalizada com sucesso. Obrigado por confiar na mediação do LarAngola Imóveis.
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-2">
                        <div className="flex flex-wrap justify-center gap-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(inq.dataCriacao).toLocaleDateString('pt-AO')}
                          </span>
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {isSeller ? `De: ${inq.compradorNome}` : `Para: ${inq.vendedorNome}`}
                          </span>
                        </div>
                        
                        <div className="flex gap-3 w-full sm:w-auto">
                          {isSeller && isNew && (
                            <div className="flex gap-2 w-full sm:w-auto">
                              <Button onClick={() => handleAccept(inq.id, inq.imovelId)} className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-700 gap-2 rounded-xl h-12 font-black px-6 shadow-lg shadow-emerald-900/20">
                                <CheckCircle className="h-4 w-4" /> Aceitar Proposta
                              </Button>
                              <Button variant="outline" onClick={() => handleReject(inq.id)} className="flex-1 sm:flex-none text-red-600 border-red-200 hover:bg-red-50 gap-2 rounded-xl h-12 font-black px-6">
                                <XCircle className="h-4 w-4" /> Rejeitar
                              </Button>
                            </div>
                          )}
                          <Button asChild variant="ghost" className="flex-1 sm:flex-none text-primary font-black gap-2 h-12 rounded-xl">
                            <Link href={`/property-detail?id=${inq.imovelId}`}>
                              Ver Imóvel <ArrowRight className="h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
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
                  <p className="text-muted-foreground text-sm">Quando enviar ou receber uma proposta, ela aparecerá aqui para mediação segura.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
