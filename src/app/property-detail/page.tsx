
"use client";

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { PropertySimulator } from '@/components/properties/PropertySimulator';
import { Badge } from '@/components/ui/badge';
import { MapPin, Maximize2, Share2, Heart, Calendar, Loader2, Trash2, Edit3, Eye, ShieldCheck, Lock, Clock, X, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useDoc, useFirestore, useMemoFirebase, useUser, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { doc, increment } from 'firebase/firestore';
import { Property } from '@/types/property';
import { toast } from '@/hooks/use-toast';
import Link from 'next/link';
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
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  const propertyRef = useMemoFirebase(() => {
    return id ? doc(db, 'public_imoveis', id) : null;
  }, [db, id]);

  const { data: property, isLoading } = useDoc<Property>(propertyRef);

  const userProfileRef = useMemoFirebase(() => {
    return user ? doc(db, 'user_profiles', user.uid) : null;
  }, [db, user]);

  const { data: profile } = useDoc(userProfileRef);

  // Incrementar contador de visualizações
  useEffect(() => {
    if (id && db) {
      updateDocumentNonBlocking(doc(db, 'public_imoveis', id), {
        viewCount: increment(1)
      });
    }
  }, [id, db]);

  if (!id) return <div className="min-h-screen flex items-center justify-center text-muted-foreground text-sm font-bold">ID inválido.</div>;

  if (isLoading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
      <Loader2 className="h-10 w-10 text-primary animate-spin" />
      <div className="text-center">
        <p className="text-sm font-black uppercase tracking-widest text-primary">polasp</p>
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">a carregar...</p>
      </div>
    </div>
  );

  if (!property) return <div className="min-h-screen flex items-center justify-center text-muted-foreground text-sm font-bold">Imóvel não encontrado.</div>;

  const isOwner = user?.uid === property.sellerId;
  const isFavorite = profile?.favoriteIds?.includes(property.id);
  const isSold = property.status === 'arrendado';
  const inNegotiation = property.status === 'negociacao';
  const images = property.images || [];

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: `polasp: ${property.title}`, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast({ title: "Link Copiado", description: "O link foi copiado para a área de transferência." });
      }
    } catch (err) {
      toast({ title: "Erro ao partilhar", variant: "destructive" });
    }
  };

  const handleFavoriteToggle = () => {
    if (!user) { router.push('/login'); return; }
    if (isOwner) return;

    setIsFavoriting(true);
    const currentFavorites = profile?.favoriteIds || [];
    const newFavorites = isFavorite ? currentFavorites.filter((fid: string) => fid !== property.id) : [...currentFavorites, property.id];

    updateDocumentNonBlocking(doc(db, 'user_profiles', user.uid), { favoriteIds: newFavorites });
    setTimeout(() => { setIsFavoriting(false); toast({ title: isFavorite ? "Removido" : "Adicionado", description: "Sua lista de desejos foi atualizada." }); }, 500);
  };

  const handleDelete = () => {
    setIsDeleting(true);
    deleteDocumentNonBlocking(doc(db, 'public_imoveis', property.id));
    toast({ title: "Removido", description: "O anúncio foi retirado." });
    router.push('/my-properties');
  };

  return (
    <div className="min-h-screen pb-32 bg-slate-50">
      <Navbar />
      <main className="container px-4 mx-auto pt-6">
        {isOwner && (
          <div className="bg-primary/10 border border-primary/20 p-5 rounded-[2rem] mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-8 w-8 text-primary" />
              <div><h4 className="font-bold text-primary">Painel do Proprietário</h4><p className="text-xs text-muted-foreground">Gerencie o seu anúncio aqui.</p></div>
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              {!isSold && <Button asChild variant="outline" className="flex-1 bg-white rounded-xl border-primary/20 h-12 text-xs font-bold"><Link href={`/edit-property?id=${property.id}`}><Edit3 className="mr-2 h-4 w-4" /> Editar</Link></Button>}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="flex-1 rounded-xl h-12" disabled={isDeleting}><Trash2 className="h-4 w-4" /></Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-[2.5rem]">
                  <AlertDialogHeader><AlertDialogTitle>Eliminar Anúncio?</AlertDialogTitle><AlertDialogDescription>Esta ação removerá permanentemente o imóvel da plataforma.</AlertDialogDescription></AlertDialogHeader>
                  <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={handleDelete} className="bg-destructive">Eliminar</AlertDialogAction></AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6">
          <div className="space-y-2 w-full">
            <div className="flex flex-wrap gap-2 mb-2">
              <Badge className="bg-primary text-white capitalize">{property.type}</Badge>
              {isSold && <Badge className="bg-slate-900 text-white gap-1"><Lock className="h-3 w-3" /> ARRENDADO</Badge>}
              {inNegotiation && <Badge className="bg-orange-500 text-white gap-1"><Clock className="h-3 w-3" /> EM NEGOCIAÇÃO</Badge>}
              <Badge variant="outline" className="bg-white border-blue-200 text-blue-700 gap-1"><Wallet className="h-3 w-3" /> {property.paymentTerms?.paymentFrequency || '1 mês'}</Badge>
            </div>
            <h1 className="text-2xl md:text-4xl font-black text-slate-900 font-headline uppercase tracking-tighter">{property.title}</h1>
            <div className="flex items-center text-slate-500 text-sm font-bold"><MapPin className="h-4 w-4 mr-1 text-accent" />{property.location}</div>
          </div>
          <div className="flex md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-3">
            <div className="flex gap-2">
              <Button variant="outline" size="icon" className="rounded-full h-10 w-10 bg-white" onClick={handleShare}><Share2 className="h-4 w-4" /></Button>
              <Button variant={isFavorite ? "default" : "outline"} size="icon" onClick={handleFavoriteToggle} disabled={isFavoriting || isOwner} className="rounded-full h-10 w-10">
                {isFavoriting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current text-accent' : ''}`} />}
              </Button>
            </div>
            <div className="text-right">
              <p className="text-2xl md:text-3xl font-black text-primary">{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(property.price)}</p>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Preço por mês</p>
            </div>
          </div>
        </div>

        <div className="mb-10 group">
          <div className={`grid gap-2 overflow-hidden rounded-[2rem] bg-slate-200 relative ${
            images.length === 1 ? 'grid-cols-1' : 
            images.length === 2 ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-3'
          }`}>
            {images.map((img, idx) => (
              <div 
                key={idx} 
                className={`relative cursor-pointer overflow-hidden ${images.length === 3 && idx === 0 ? 'row-span-2' : 'aspect-video md:aspect-square'}`}
                onClick={() => setSelectedImage(img)}
              >
                <img src={img} className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" alt={`${property.title} ${idx}`} />
              </div>
            ))}
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-4 text-center">Clique em qualquer foto para ver em ecrã total</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 bg-white p-6 rounded-[2rem] border shadow-xl">
              <div className="flex flex-col items-center text-center">
                <Wallet className="h-6 w-6 text-accent mb-2" />
                <span className="text-[10px] font-black uppercase text-slate-400">Pagamento</span>
                <span className="font-bold text-slate-900">{property.paymentTerms?.paymentFrequency || 'Mensal'}</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <Eye className="h-6 w-6 text-primary mb-2" />
                <span className="text-[10px] font-black uppercase text-slate-400">Estado</span>
                <span className="font-bold text-slate-900 capitalize">{property.status}</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <ShieldCheck className="h-6 w-6 text-accent mb-2" />
                <span className="text-[10px] font-black uppercase text-slate-400">Documentação</span>
                <span className="font-bold text-slate-900">Verificada</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <Calendar className="h-6 w-6 text-primary mb-2" />
                <span className="text-[10px] font-black uppercase text-slate-400">Publicado</span>
                <span className="font-bold text-slate-900">{property.createdAt ? new Date(property.createdAt).toLocaleDateString('pt-AO') : 'Recente'}</span>
              </div>
              <div className="flex flex-col items-center text-center col-span-2 md:col-span-1">
                <Eye className="h-6 w-6 text-accent mb-2" />
                <span className="text-[10px] font-black uppercase text-slate-400">Visitas</span>
                <span className="font-bold text-slate-900">{property.viewCount || 0} visualizações</span>
              </div>
            </div>

            <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border space-y-4">
              <h2 className="text-xl font-black font-headline uppercase border-b pb-4">Descrição</h2>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line text-sm md:text-base">{property.description}</p>
              <div className="pt-6">
                <Badge variant="outline" className="text-xs font-bold px-4 py-2 rounded-xl">Condição: {property.currentCondition}</Badge>
              </div>
            </section>
          </div>
          <div className="lg:col-span-1">
            <PropertySimulator property={property} />
          </div>
        </div>
      </main>

      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-[100vw] h-[100vh] p-0 border-none bg-black/95 flex items-center justify-center z-[100]">
          <DialogTitle className="sr-only">Visualização de Imagem em Ecrã Total</DialogTitle>
          {selectedImage && (
            <div className="relative w-full h-full flex items-center justify-center">
              <img src={selectedImage} className="max-w-full max-h-full object-contain" alt="Ecrã Total" />
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-6 right-6 text-white hover:bg-white/20 rounded-full h-12 w-12"
                onClick={() => setSelectedImage(null)}
              >
                <X className="h-8 w-8" />
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function PropertyDetailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <div className="text-center">
          <p className="text-sm font-black uppercase tracking-widest text-primary">polasp</p>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">a carregar...</p>
        </div>
      </div>
    }>
      <PropertyDetailContent />
    </Suspense>
  );
}
