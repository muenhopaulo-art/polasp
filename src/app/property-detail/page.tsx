
"use client";

import { Suspense, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { PropertySimulator } from '@/components/properties/PropertySimulator';
import { Badge } from '@/components/ui/badge';
import { MapPin, Maximize2, Share2, Heart, Phone, Mail, Calendar, MessageCircle, Loader2, Trash2, Edit3, Eye, ShieldCheck, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useDoc, useFirestore, useMemoFirebase, useUser, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Property } from '@/types/property';
import { toast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

function PropertyDetailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get('id');
  const db = useFirestore();
  const { user } = useUser();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isFavoriting, setIsFavoriting] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  
  const propertyRef = useMemoFirebase(() => {
    return id ? doc(db, 'public_imoveis', id) : null;
  }, [db, id]);

  const { data: property, isLoading } = useDoc<Property>(propertyRef);

  const userProfileRef = useMemoFirebase(() => {
    return user ? doc(db, 'user_profiles', user.uid) : null;
  }, [db, user]);

  const { data: profile } = useDoc(userProfileRef);

  if (!id) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">ID do imóvel não fornecido.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-muted-foreground animate-pulse">Buscando detalhes do imóvel...</p>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Imóvel não encontrado.</p>
      </div>
    );
  }

  const isOwner = user?.uid === property.sellerId;
  const isFavorite = profile?.favoriteIds?.includes(property.id);

  const handleShare = async () => {
    setShareError(null);
    const shareData = {
      title: `LarAngola: ${property.title}`,
      text: `Confira este imóvel em ${property.location} no LarAngola: ${property.title}.`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        throw new Error('Navegador não suporta partilha nativa');
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      
      // If permission denied or restricted environment
      try {
        await navigator.clipboard.writeText(window.location.href);
        toast({
          title: "Link Copiado",
          description: "O navegador bloqueou a partilha nativa, mas copiámos o link para si.",
        });
      } catch (clipboardErr) {
        setShareError("O navegador bloqueou a partilha e o acesso à área de transferência. Por favor, permita estas permissões nas definições do site.");
      }
    }
  };

  const handleFavoriteToggle = () => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (isOwner) return;

    setIsFavoriting(true);
    const currentFavorites = profile?.favoriteIds || [];
    let newFavorites;

    if (isFavorite) {
      newFavorites = currentFavorites.filter((favId: string) => favId !== property.id);
    } else {
      newFavorites = [...currentFavorites, property.id];
    }

    updateDocumentNonBlocking(doc(db, 'user_profiles', user.uid), {
      favoriteIds: newFavorites
    });

    setTimeout(() => {
      setIsFavoriting(false);
      toast({
        title: isFavorite ? "Removido dos Favoritos" : "Adicionado aos Favoritos",
        description: isFavorite ? "O imóvel saiu da sua lista." : "Agora este imóvel está na sua lista de desejos.",
      });
    }, 500);
  };

  const handleDelete = () => {
    setIsDeleting(true);
    try {
      deleteDocumentNonBlocking(doc(db, 'public_imoveis', property.id));
      toast({
        title: "Anúncio Removido",
        description: "O seu imóvel foi retirado da plataforma com sucesso.",
      });
      router.push('/my-properties');
    } catch (error) {
      setIsDeleting(false);
      toast({
        title: "Erro ao remover",
        variant: "destructive",
      });
    }
  };

  const formattedPrice = new Intl.NumberFormat('pt-AO', {
    style: 'currency',
    currency: 'AOA',
  }).format(property.price);

  return (
    <div className="min-h-screen pb-32 md:pb-20 bg-muted/10">
      <Navbar />
      
      <main className="container px-4 mx-auto pt-6 md:pt-8">
        {shareError && (
          <Alert variant="destructive" className="mb-6 rounded-2xl border-destructive/20 bg-destructive/5">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle className="font-bold">Permissão de Partilha Bloqueada</AlertTitle>
            <AlertDescription className="text-xs">
              {shareError} <button onClick={() => window.location.reload()} className="underline font-bold">Recarregar página para tentar novamente.</button>
            </AlertDescription>
          </Alert>
        )}

        {isOwner && (
          <div className="bg-primary/10 border border-primary/20 p-4 rounded-2xl mb-8 flex flex-col md:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-bold text-primary">Painel do Vendedor</h4>
                <p className="text-xs text-muted-foreground">Este anúncio é seu. Gerencie-o abaixo.</p>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <Button variant="outline" className="flex-1 md:flex-none gap-2 bg-white rounded-xl border-primary/20 text-primary">
                <Edit3 className="h-4 w-4" /> Editar
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="flex-1 md:flex-none gap-2 rounded-xl shadow-lg" disabled={isDeleting}>
                    {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Eliminar
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-3xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Tem certeza absoluta?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta ação não pode ser desfeita. Isso excluirá permanentemente o anúncio
                      "<strong>{property.title}</strong>".
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="rounded-xl">Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90 rounded-xl">
                      Sim, Eliminar Anúncio
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6 md:mb-8">
          <div className="space-y-2 w-full">
            <div className="flex flex-wrap gap-2 mb-2">
              <Badge className="bg-primary text-white capitalize">{property.type}</Badge>
              {property.paymentTerms?.allowInstallments && (
                <Badge className="bg-accent text-white">Parcelamento OK</Badge>
              )}
              {property.allowNegotiation ? (
                <Badge variant="outline" className="border-green-500 text-green-600 font-bold bg-green-50">
                  <MessageCircle className="h-3 w-3 mr-1" /> Negociável
                </Badge>
              ) : (
                <Badge variant="outline" className="border-muted-foreground text-muted-foreground font-bold">
                  Preço Fixo
                </Badge>
              )}
            </div>
            <h1 className="text-2xl md:text-4xl font-bold font-headline text-primary">{property.title}</h1>
            <div className="flex items-center text-muted-foreground text-sm">
              <MapPin className="h-4 w-4 mr-1 text-accent shrink-0" />
              {property.location}
            </div>
          </div>
          
          <div className="flex md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-3">
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="icon" 
                className="rounded-full h-10 w-10 bg-white shadow-sm hover:text-primary transition-colors"
                onClick={handleShare}
                title="Partilhar"
              >
                <Share2 className="h-4 w-4" />
              </Button>
              <Button 
                variant={isFavorite ? "default" : "outline"} 
                size="icon" 
                onClick={handleFavoriteToggle}
                disabled={isFavoriting || isOwner}
                className={`rounded-full h-10 w-10 shadow-sm transition-all ${isFavorite ? 'bg-accent text-white' : 'bg-white'}`}
              >
                {isFavoriting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />}
              </Button>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground font-bold uppercase tracking-tighter">Preço Final</p>
              <p className="text-2xl md:text-3xl font-bold text-primary">{formattedPrice}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-4 mb-8 md:mb-12">
          <div className="md:col-span-3 relative rounded-2xl md:rounded-[2rem] overflow-hidden shadow-xl aspect-video md:aspect-auto md:h-[550px] border-4 border-white">
            <img src={property.images[0]} className="w-full h-full object-cover" alt={property.title} />
          </div>
          <div className="hidden md:flex flex-col gap-4">
            <div className="flex-1 relative rounded-2xl overflow-hidden border-4 border-white shadow-lg">
              <img src="https://picsum.photos/seed/pdetail1/400/300" className="w-full h-full object-cover" alt="Detail 1" />
            </div>
            <div className="flex-1 relative rounded-2xl overflow-hidden border-4 border-white shadow-lg">
              <img src="https://picsum.photos/seed/pdetail2/400/300" className="w-full h-full object-cover" alt="Detail 2" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
          <div className="lg:col-span-2 space-y-8 md:space-y-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 bg-white p-6 rounded-[2rem] border shadow-xl">
              <div className="flex flex-col items-center text-center p-2 rounded-2xl hover:bg-muted/30 transition-colors">
                <Maximize2 className="h-6 w-6 text-accent mb-2" />
                <span className="text-[10px] text-muted-foreground uppercase font-black tracking-wider">Área Total</span>
                <span className="font-bold text-sm md:text-base">{property.sizeInSquareMeters} m²</span>
              </div>
              <div className="flex flex-col items-center text-center p-2 rounded-2xl hover:bg-muted/30 transition-colors">
                <Eye className="h-6 w-6 text-primary mb-2" />
                <span className="text-[10px] text-muted-foreground uppercase font-black tracking-wider">Visitas</span>
                <span className="font-bold text-sm md:text-base">124</span>
              </div>
              <div className="flex flex-col items-center text-center p-2 rounded-2xl hover:bg-muted/30 transition-colors">
                <div className="h-6 flex items-center mb-2">
                  <Badge variant="outline" className="text-[9px] text-green-600 border-green-200 bg-green-50 h-auto font-black uppercase">Ativo</Badge>
                </div>
                <span className="text-[10px] text-muted-foreground uppercase font-black tracking-wider">Estado</span>
                <span className="font-bold text-sm md:text-base">Público</span>
              </div>
              <div className="flex flex-col items-center text-center p-2 rounded-2xl hover:bg-muted/30 transition-colors">
                <MapPin className="h-6 w-6 text-accent mb-2" />
                <span className="text-[10px] text-muted-foreground uppercase font-black tracking-wider">País</span>
                <span className="font-bold text-sm md:text-base">Angola</span>
              </div>
            </div>

            <section className="space-y-4 bg-white p-8 rounded-[2rem] shadow-sm border">
              <h2 className="text-xl md:text-2xl font-bold font-headline border-b pb-4 flex items-center gap-2">
                <div className="h-2 w-8 bg-primary rounded-full"></div>
                Descrição Completa
              </h2>
              <p className="text-muted-foreground text-sm md:text-base leading-relaxed whitespace-pre-line italic">
                "{property.description}"
              </p>
              <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-muted/30 p-4 rounded-2xl">
                  <h3 className="font-black uppercase text-[10px] mb-2 text-primary">Condição Atual</h3>
                  <Badge variant="secondary" className="text-xs md:text-sm px-3 py-1 bg-white border shadow-sm">{property.currentCondition}</Badge>
                </div>
                <div className="bg-muted/30 p-4 rounded-2xl">
                  <h3 className="font-black uppercase text-[10px] mb-2 text-primary">Data de Publicação</h3>
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <Calendar className="h-4 w-4 text-accent" />
                    {property.createdAt ? new Date(property.createdAt).toLocaleDateString('pt-AO') : 'N/A'}
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-primary p-8 rounded-[2.5rem] text-white flex flex-col md:flex-row items-center gap-8 shadow-2xl shadow-primary/30">
              <div className="h-24 w-24 rounded-3xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white text-4xl font-black border border-white/30 rotate-3">
                {property.sellerName?.charAt(0) || 'V'}
              </div>
              <div className="flex-1 space-y-2 text-center md:text-left">
                <h3 className="text-2xl md:text-3xl font-bold font-headline">{isOwner ? "Seu Perfil de Vendedor" : property.sellerName}</h3>
                <p className="text-primary-foreground/80 text-sm">{isOwner ? "Você está visualizando como os seus clientes o veem." : "Agente responsável por este anúncio em Angola."}</p>
                {!isOwner && (
                  <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-4">
                    <Button className="bg-white text-primary hover:bg-white/90 gap-2 h-12 px-6 rounded-xl font-bold">
                      <Phone className="h-4 w-4" /> {property.sellerPhone || 'Ver Telefone'}
                    </Button>
                    <Button variant="outline" className="gap-2 border-white/30 text-white hover:bg-white/10 h-12 px-6 rounded-xl font-bold backdrop-blur-sm">
                      <Mail className="h-4 w-4" /> Enviar Mensagem
                    </Button>
                  </div>
                )}
              </div>
            </section>
          </div>

          <div className="lg:col-span-1">
            <PropertySimulator property={property} />
          </div>
        </div>
      </main>

      {!isOwner && (
        <div className="md:hidden fixed bottom-[64px] left-0 right-0 bg-background/80 backdrop-blur-lg border-t p-4 z-40 flex gap-3">
          <Button className="flex-1 bg-primary h-12 rounded-xl gap-2 font-bold shadow-lg">
            <Phone className="h-4 w-4" /> Ligar
          </Button>
          <Button variant="outline" className="flex-1 border-primary text-primary h-12 rounded-xl font-bold">
            Mensagem
          </Button>
        </div>
      )}
    </div>
  );
}

export default function PropertyDetailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    }>
      <PropertyDetailContent />
    </Suspense>
  );
}
