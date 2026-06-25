
"use client";

import { Navbar } from '@/components/layout/Navbar';
import { PropertyCard } from '@/components/properties/PropertyCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Loader2, Building2, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Property } from '@/types/property';

export default function MyPropertiesPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  const myPropertiesQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(db, 'public_imoveis'), 
      where('sellerId', '==', user.uid)
    );
  }, [db, user]);

  const { data: properties, isLoading: isQueryLoading } = useCollection<Property>(myPropertiesQuery);

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-slate-50">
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
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-4 bg-slate-50">
        <Building2 className="h-16 w-16 text-slate-200" />
        <h1 className="text-2xl font-black uppercase tracking-tighter">Acesso Restrito</h1>
        <p className="text-slate-500 text-sm max-w-xs text-center font-medium">Inicie sessão para gerir os seus imóveis publicados na plataforma.</p>
        <Button asChild className="rounded-xl px-10 h-14 font-black uppercase text-xs tracking-widest"><Link href="/login">Ir para Login</Link></Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <Navbar />
      <main className="container px-4 mx-auto pt-8">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div className="space-y-1">
              <Button asChild variant="ghost" className="pl-0 text-slate-400 gap-1 font-bold mb-2 hover:bg-transparent hover:text-primary">
                <Link href="/profile"><ChevronLeft className="h-4 w-4" /> Voltar ao Perfil</Link>
              </Button>
              <h1 className="text-3xl md:text-5xl font-black font-headline text-slate-900 uppercase tracking-tighter">Meu Património</h1>
              <p className="text-slate-500 text-sm font-medium">Gerencie e acompanhe o estado de todos os seus anúncios.</p>
            </div>
            <Button asChild className="w-full md:w-auto rounded-2xl h-16 px-10 bg-accent font-black gap-2 shadow-xl shadow-accent/20 uppercase tracking-tighter transition-all active:scale-95">
              <Link href="/publish"><PlusCircle className="h-6 w-6" /> Publicar Novo</Link>
            </Button>
          </div>

          {isQueryLoading ? (
            <div className="flex flex-col items-center justify-center py-32 gap-3">
              <Loader2 className="h-10 w-10 text-primary animate-spin" />
              <div className="text-center">
                <p className="text-sm font-black uppercase tracking-widest text-primary">polasp</p>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">a carregar...</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {properties && properties.length > 0 ? (
                properties.map(prop => (
                  <div key={prop.id} className="relative group">
                    <PropertyCard property={prop} />
                    <div className="absolute top-4 right-4 z-10">
                      <Badge className="bg-primary/95 backdrop-blur-sm shadow-xl border-2 border-white font-black uppercase text-[9px] tracking-widest px-4 py-1.5 rounded-full">
                        Proprietário
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-24 text-center space-y-6 bg-white rounded-[3rem] border-2 border-dashed border-slate-200 p-8">
                  <Building2 className="h-20 w-20 mx-auto text-slate-100" />
                  <div className="space-y-2">
                    <h3 className="text-xl font-black uppercase tracking-tighter text-slate-400">Sem anúncios ativos</h3>
                    <p className="text-slate-500 text-sm max-w-sm mx-auto font-medium">Aproveite para colocar o seu primeiro terreno ou casa na nossa montra e comece a vender hoje.</p>
                  </div>
                  <Button asChild variant="outline" className="rounded-2xl border-primary text-primary px-10 h-14 font-black uppercase text-xs tracking-widest hover:bg-primary hover:text-white transition-all"><Link href="/publish">Publicar agora</Link></Button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
