
"use client";

import { Navbar } from '@/components/layout/Navbar';
import { PropertyCard } from '@/components/properties/PropertyCard';
import { Button } from '@/components/ui/button';
import { Heart, Loader2, Search, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where, documentId } from 'firebase/firestore';
import { Property } from '@/types/property';

export default function FavoritesPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  const userProfileRef = useMemoFirebase(() => {
    return user ? doc(db, 'user_profiles', user.uid) : null;
  }, [db, user]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  const favoritesQuery = useMemoFirebase(() => {
    const ids = profile?.favoriteIds || [];
    if (!user || ids.length === 0) return null;
    
    // O Firestore limita 'in' a 10 ou 30 itens dependendo da versão, 
    // mas para um MVP de favoritos funciona bem.
    return query(
      collection(db, 'public_imoveis'),
      where(documentId(), 'in', ids.slice(0, 10))
    );
  }, [db, profile?.favoriteIds, user]);

  const { data: properties, isLoading: isPropertiesLoading } = useCollection<Property>(favoritesQuery);

  if (isUserLoading || isProfileLoading) {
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
          <Heart className="h-12 w-12 text-muted-foreground" />
        </div>
        <h1 className="text-2xl font-bold text-center">Inicie sessão para ver os seus favoritos</h1>
        <Button asChild className="rounded-xl px-8 h-12"><Link href="/login">Ir para Login</Link></Button>
      </div>
    );
  }

  const hasFavorites = profile?.favoriteIds?.length > 0;

  return (
    <div className="min-h-screen bg-muted/30 pb-24">
      <Navbar />
      
      <main className="container px-4 mx-auto pt-8">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="space-y-2">
            <Button asChild variant="ghost" className="pl-0 text-muted-foreground hover:text-primary gap-1">
              <Link href="/profile"><ChevronLeft className="h-4 w-4" /> Voltar ao Perfil</Link>
            </Button>
            <h1 className="text-3xl font-black font-headline text-accent uppercase tracking-tighter">Lista de Desejos</h1>
            <p className="text-muted-foreground">Os terrenos e casas que você mais gostou no LarAngola.</p>
          </div>

          {isPropertiesLoading && hasFavorites ? (
            <div className="flex flex-col items-center justify-center py-32 gap-3">
              <Loader2 className="h-12 w-12 text-primary animate-spin" />
              <div className="text-center">
                <p className="text-sm font-black uppercase tracking-widest text-primary">polasp</p>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">a carregar...</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {properties && properties.length > 0 ? (
                properties.map(prop => (
                  <PropertyCard key={prop.id} property={prop} />
                ))
              ) : (
                <div className="col-span-full py-24 text-center space-y-6 bg-white rounded-[2.5rem] border-2 border-dashed border-muted shadow-sm">
                  <div className="h-20 w-20 bg-pink-50 rounded-3xl flex items-center justify-center mx-auto">
                    <Heart className="h-10 w-10 text-pink-400" />
                  </div>
                  <div className="space-y-2 max-w-sm mx-auto">
                    <h3 className="text-xl font-bold">Sua lista está vazia</h3>
                    <p className="text-muted-foreground text-sm">Explore os anúncios e clique no coração para guardar os imóveis que lhe interessam.</p>
                  </div>
                  <Button asChild className="rounded-xl bg-primary hover:bg-primary/90 h-12 px-8">
                    <Link href="/properties"><Search className="h-4 w-4 mr-2" /> Explorar Imóveis</Link>
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
