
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
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-muted/30">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-muted-foreground font-bold italic">A carregar o seu património...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-4">
        <div className="bg-muted p-8 rounded-full">
          <Building2 className="h-12 w-12 text-muted-foreground" />
        </div>
        <h1 className="text-2xl font-black uppercase tracking-tighter text-center">Inicie sessão</h1>
        <p className="text-muted-foreground text-center">Precisa de estar autenticado para gerir os seus imóveis.</p>
        <Button asChild className="rounded-xl px-8 h-12 font-bold"><Link href="/login">Ir para Login</Link></Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 pb-24">
      <Navbar />
      
      <main className="container px-4 mx-auto pt-8">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="flex flex-col gap-4">
            <Button asChild variant="ghost" className="w-fit pl-0 text-muted-foreground hover:text-primary gap-1 font-bold">
              <Link href="/profile"><ChevronLeft className="h-4 w-4" /> Voltar ao Perfil</Link>
            </Button>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
              <div className="space-y-1">
                <h1 className="text-3xl md:text-4xl font-black font-headline text-primary uppercase tracking-tighter">Meus Anúncios</h1>
                <p className="text-muted-foreground text-sm">Gerencie os seus terrenos e casas publicados no LarAngola.</p>
              </div>
              <Button asChild className="w-full md:w-auto rounded-2xl h-14 px-8 bg-accent hover:bg-accent/90 gap-2 font-black text-lg shadow-xl shadow-accent/20">
                <Link href="/publish">
                  <PlusCircle className="h-5 w-5" /> Publicar Novo
                </Link>
              </Button>
            </div>
          </div>

          {isQueryLoading ? (
            <div className="flex flex-col items-center justify-center py-32 gap-4">
              <Loader2 className="h-12 w-12 text-primary animate-spin" />
              <p className="text-muted-foreground font-bold italic">Buscando os seus imóveis...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {properties && properties.length > 0 ? (
                properties.map(prop => (
                  <div key={prop.id} className="relative group">
                    <PropertyCard property={prop} />
                    <div className="absolute top-4 right-4 z-10">
                      <Badge className="bg-primary/90 backdrop-blur-sm shadow-lg border-2 border-white font-black uppercase text-[10px] tracking-widest px-3 py-1">
                        Dono
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-24 text-center space-y-6 bg-white rounded-[2.5rem] border-2 border-dashed border-muted shadow-sm p-6">
                  <div className="h-20 w-20 bg-muted rounded-3xl flex items-center justify-center mx-auto">
                    <Building2 className="h-10 w-10 text-muted-foreground" />
                  </div>
                  <div className="space-y-2 max-w-sm mx-auto">
                    <h3 className="text-xl font-black uppercase tracking-tighter">Sem anúncios ativos</h3>
                    <p className="text-muted-foreground text-sm">Publique o seu primeiro imóvel hoje e alcance milhares de compradores em Angola.</p>
                  </div>
                  <Button asChild variant="outline" className="rounded-xl border-primary text-primary hover:bg-primary/5 h-12 font-bold px-8">
                    <Link href="/publish">Começar a Vender Agora</Link>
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
