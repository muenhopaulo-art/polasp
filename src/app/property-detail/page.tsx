
"use client";

import { Suspense, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { PropertySimulator } from '@/components/properties/PropertySimulator';
import { Badge } from '@/components/ui/badge';
import { MapPin, Maximize2, Share2, Heart, Calendar, Loader2, Trash2, Edit3, Eye, ShieldCheck, AlertCircle, Lock, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useDoc, useFirestore, useMemoFirebase, useUser, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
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
  const [shareError, setShareError] = useState<string | null>(null);
  
  const propertyRef = useMemoFirebase(() => {
    return id ? doc(db, 'public_imoveis', id) : null;
  }, [db, id]);

  const { data: property, isLoading } = useDoc<Property>(propertyRef);

  const userProfileRef = useMemoFirebase(() => {
    return user ? doc(db, 'user_profiles', user.uid) : null;
  }, [db, user]);

  const { data: profile } = useDoc(userProfileRef);

  if (!id) return <div className="min-h-screen flex items-center justify-center text-muted-foreground text-sm font-bold">ID inválido.</div>;

  if (isLoading) return <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50"><Loader2 className="h-10 w-10 text-primary animate-spin" /><p className="text-xs font-black uppercase tracking-widest text-slate-400">Buscando detalhes...</p></div>;

  if (!property) return <div className="min-h-screen flex items-center justify-center text-muted-foreground text-sm font-bold">Imóvel não encontrado.</div>;

  const isOwner = user?.uid === property.sellerId;
  const isFavorite = profile?.favoriteIds?.includes(property.id);
  const isSold = property.status === 'vendido';
  const inNegotiation = property.status === 'negociacao';

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: `LarAngola: ${property.title}`, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast({ title: "Link Copiado", description: "O link foi copiado para a área de transferência." });
      }
    } catch (err) {
      setShareError("Não foi possível partilhar o link.");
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
    try {
      deleteDocumentNonBlocking(doc(db, 'public_imoveis', property.id));
      toast({ title: "Removido", description: "O anúncio foi retirado com sucesso." });
      router.push('/my-properties');
    } catch {
      setIsDeleting(false);
      toast({ title: "Erro", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen pb-32 bg-slate-50">
      <Navbar />
      <main className="container px-4 mx-auto pt-6">
        {shareError && <Alert variant="destructive" className="mb-6 rounded-2xl"><AlertCircle className="h-4 w-4" /><AlertDescription className="text-xs">{shareError}</AlertDescription></Alert>}

        {isOwner && (
          <div className="bg-primary/10 border border-primary/20 p-5 rounded-[2rem] mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-8 w-8 text-primary" />
              <div><h4 className="font-bold text-primary">Painel do Vendedor</h4><p className="text-xs text-muted-foreground">Gerencie o seu anúncio aqui.</p></div>
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              {!isSold && <Button asChild variant="outline" className="flex-1 bg-white rounded-xl border-primary/20 h-12 text-xs font-bold"><Link href={`/edit-property?id=${property.id}`}><Edit3 className="mr-2 h-4 w-4" /> Editar</Link></Button>}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="flex-1 rounded-xl h-12" disabled={isDeleting}><Trash2 className="h-4 w-4" /></Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-[2.5rem] p-8">
                  <AlertDialogHeader><AlertDialogTitle className="text-2xl font-black uppercase tracking-tighter">Eliminar Anúncio?</AlertDialogTitle><AlertDialogDescription className="text-sm">Esta ação é irreversível e removerá o imóvel da plataforma.</AlertDialogDescription></AlertDialogHeader>
                  <AlertDialogFooter className="mt-6"><AlertDialogCancel className="rounded-xl h-12">Cancelar</AlertDialogCancel><AlertDialogAction onClick={handleDelete} className="bg-destructive rounded-xl h-12">Sim, Eliminar</AlertDialogAction></AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6">
          <div className="space-y-2 w-full">
            <div className="flex flex-wrap gap-2 mb-2">
              <Badge className="bg-primary text-white capitalize px-3 py-1 font-black text-[10px] tracking-widest">{property.type}</Badge>
              {isSold && <Badge className="bg-slate-900 text-white gap-1 px-3 py-1 font-black text-[10px] tracking-widest"><Lock className="h-3 w-3" /> VENDIDO</Badge>}
              {inNegotiation && <Badge className="bg-orange-500 text-white gap-1 px-3 py-1 font-black text-[10px] tracking-widest"><Clock className="h-3 w-3" /> EM NEGOCIAÇÃO</Badge>}
              {!isSold && !inNegotiation && property.paymentTerms?.allowInstallments && <Badge className="bg-emerald-600 text-white px-3 py-1 font-black text-[10px] tracking-widest">Parcelamento OK</Badge>}
            </div>
            <h1 className="text-2xl md:text-4xl font-black text-slate-900 font-headline uppercase tracking-tighter leading-tight">{property.title}</h1>
            <div className="flex items-center text-slate-500 text-sm font-bold"><MapPin className="h-4 w-4 mr-1 text-accent" />{property.location}</div>
          </div>
          <div className="flex md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-3">
            <div className="flex gap-2">
              <Button variant="outline" size="icon" className="rounded-full h-10 w-10 bg-white shadow-sm" onClick={handleShare}><Share2 className="h-4 w-4" /></Button>
              <Button variant={isFavorite ? "default" : "outline"} size="icon" onClick={handleFavoriteToggle} disabled={isFavoriting || isOwner} className={`rounded-full h-10 w-10 ${isFavorite ? 'bg-accent text-white' : 'bg-white shadow-sm'}`}>
                {isFavoriting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />}
              </Button>
            </div>
            <p className="text-2xl md:text-3xl font-black text-primary">{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(property.price)}</p>
          </div>
        </div>

        <div className="relative rounded-[2rem] md:rounded-[3rem] overflow-hidden shadow-2xl aspect-video mb-10 border-4 md:border-8 border-white">
          {isSold && <div className="absolute inset-0 z-10 bg-slate-900/60 flex items-center justify-center"><div className="border-4 md:border-8 border-white text-white px-6 md:px-10 py-3 md:py-6 text-2xl md:text-5xl font-black uppercase -rotate-12 shadow-2xl">VENDIDO</div></div>}
          <img src={property.images[0]} className="w-full h-full object-cover" alt={property.title} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white p-6 rounded-[2rem] md:rounded-[2.5rem] border shadow-xl">
              <div className="flex flex-col items-center text-center">
                <Maximize2 className="h-6 w-6 text-accent mb-2" />
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Área</span>
                <span className="font-bold text-slate-900">{property.sizeInSquareMeters} m²</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <Eye className="h-6 w-6 text-primary mb-2" />
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Visitas</span>
                <span className="font-bold text-slate-900">124</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <ShieldCheck className="h-6 w-6 text-accent mb-2" />
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Estado</span>
                <span className="font-bold text-slate-900 capitalize">{property.status}</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <Calendar className="h-6 w-6 text-primary mb-2" />
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Publicado</span>
                <span className="font-bold text-slate-900">{property.createdAt ? new Date(property.createdAt).toLocaleDateString('pt-AO') : 'Recente'}</span>
              </div>
            </div>

            <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border space-y-4">
              <h2 className="text-xl font-black font-headline uppercase border-b pb-4 text-slate-900">Descrição do Imóvel</h2>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line text-sm md:text-base">"{property.description}"</p>
              <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-5 rounded-2xl border border-dashed border-slate-200">
                  <h3 className="text-[9px] font-black uppercase text-slate-400 mb-1 tracking-widest">Condição Atual</h3>
                  <p className="font-bold text-sm text-slate-800">{property.currentCondition}</p>
                </div>
              </div>
            </section>
          </div>
          <div className="lg:col-span-1">
            <PropertySimulator property={property} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default function PropertyDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>}>
      <PropertyDetailContent />
    </Suspense>
  );
}
