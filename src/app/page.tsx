
"use client";

import { useState, useEffect, useRef, useMemo } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { PropertyCard } from '@/components/properties/PropertyCard';
import { Button } from '@/components/ui/button';
import { Search, MapPin, Building2, ArrowRight, Loader2, Key, Landmark } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import { Property } from '@/types/property';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const db = useFirestore();
  const [multiplier, setMultiplier] = useState(1);
  const loaderRef = useRef<HTMLDivElement>(null);

  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-bg');
  const aptImage = PlaceHolderImages.find(img => img.id === 'cat-apartamentos');
  const houseImage = PlaceHolderImages.find(img => img.id === 'cat-casas');

  const featuredQuery = useMemoFirebase(() => {
    return query(
      collection(db, 'public_imoveis'), 
      where('isPublished', '==', true),
      where('status', '==', 'disponivel'),
      limit(20)
    );
  }, [db]);

  const { data: properties, isLoading } = useCollection<Property>(featuredQuery);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoading && properties && properties.length > 0) {
          setMultiplier((prev) => prev + 1);
        }
      },
      { threshold: 0.1 }
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [isLoading, properties]);

  const infiniteProperties = useMemo(() => {
    if (!properties) return [];
    const repeatedList = [];
    for (let i = 0; i < multiplier; i++) {
      repeatedList.push(...properties);
    }
    return repeatedList;
  }, [properties, multiplier]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-[500px] md:min-h-[600px] flex items-center justify-center overflow-hidden py-12 md:py-0">
        <div className="absolute inset-0 z-0">
          <img 
            src={heroImage?.imageUrl} 
            alt={heroImage?.description} 
            data-ai-hint={heroImage?.imageHint}
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-slate-50/40 to-transparent" />
        </div>
        
        <div className="container relative z-10 px-4 mx-auto text-center space-y-10">
          <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-6 duration-700">
            <h1 className="text-5xl md:text-8xl font-black font-headline tracking-tighter text-slate-900 leading-[0.9] uppercase">
              Arrendar em <span className="text-primary">Angola</span>
            </h1>
            <p className="text-lg md:text-2xl text-slate-700 font-bold px-4 max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
              Encontre o seu próximo lar com <span className="text-primary font-black">segurança</span> e <span className="text-blue-600 font-black">transparência</span> no polasp.
            </p>
          </div>

          <div className="max-w-3xl mx-auto bg-white p-4 rounded-[2.5rem] shadow-2xl border-none flex flex-col md:flex-row gap-4 animate-in fade-in zoom-in duration-700 delay-200">
            <div className="flex-1 flex items-center px-6 gap-4 border-b md:border-b-0 md:border-r pb-4 md:pb-0">
              <MapPin className="text-primary h-6 w-6 shrink-0" />
              <input 
                type="text" 
                placeholder="Qual zona procura?" 
                className="w-full bg-transparent border-none focus:ring-0 outline-none h-12 text-lg font-bold"
              />
            </div>
            <Button asChild className="h-16 px-12 bg-primary hover:bg-primary/90 rounded-2xl text-lg font-black uppercase tracking-tighter gap-3 w-full md:w-auto shadow-xl shadow-primary/20">
              <Link href="/properties">
                <Search className="h-6 w-6" /> Procurar Casa
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 container px-4 mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/properties?type=apartamento" className="group relative h-72 rounded-[2.5rem] overflow-hidden shadow-xl">
            <img 
              src={aptImage?.imageUrl} 
              data-ai-hint={aptImage?.imageHint}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
              alt="Apartamentos" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-end p-8 text-white">
              <Building2 className="h-10 w-10 mb-2 text-primary" />
              <h2 className="text-2xl font-black font-headline uppercase">Apartamentos</h2>
              <p className="text-xs font-bold opacity-80 uppercase tracking-widest">Zonas Centrais</p>
            </div>
          </Link>
          <Link href="/properties?type=casa" className="group relative h-72 rounded-[2.5rem] overflow-hidden shadow-xl">
            <img 
              src={houseImage?.imageUrl} 
              data-ai-hint={houseImage?.imageHint}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
              alt="Casas" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-end p-8 text-white">
              < Landmark className="h-10 w-10 mb-2 text-primary" />
              <h2 className="text-2xl font-black font-headline uppercase">Casas</h2>
              <p className="text-xs font-bold opacity-80 uppercase tracking-widest">Vivendas de Luxo</p>
            </div>
          </Link>
          <Link href="/publish" className="group relative h-72 rounded-[2.5rem] overflow-hidden shadow-xl bg-slate-900 border-4 border-dashed border-slate-800">
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center rotate-3 group-hover:rotate-0 transition-transform">
                <Key className="h-8 w-8 text-white" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-black font-headline text-white uppercase">Arrendar o meu</h2>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Publicar no polasp</p>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* Infinite Scroll Section */}
      <section className="py-20 bg-white rounded-t-[4rem] shadow-inner">
        <div className="container px-4 mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
            <div className="space-y-2">
              <h2 className="text-4xl md:text-5xl font-black font-headline text-slate-900 uppercase tracking-tighter">Ofertas Recentes</h2>
              <p className="text-slate-500 font-medium">As melhores casas para arrendar em Angola hoje.</p>
            </div>
            <Link href="/properties" className="text-primary font-black uppercase text-xs tracking-widest flex items-center gap-2 hover:gap-4 transition-all bg-slate-50 px-8 py-4 rounded-2xl">
              Ver Todas <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading && multiplier === 1 ? (
            <div className="flex flex-col items-center justify-center py-40 gap-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <div className="text-center">
                <p className="text-sm font-black uppercase tracking-widest text-primary">polasp</p>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">a carregar...</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              {infiniteProperties.length > 0 ? (
                infiniteProperties.map((prop, index) => (
                  <PropertyCard key={`${prop.id}-${index}`} property={prop} />
                ))
              ) : (
                <div className="col-span-full text-center py-20 bg-slate-50 rounded-[3rem] border-2 border-dashed">
                  <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">Nenhuma oportunidade encontrada no momento.</p>
                </div>
              )}
            </div>
          )}

          <div ref={loaderRef} className="h-40 flex items-center justify-center mt-20">
            {infiniteProperties.length > 0 && (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <div className="text-center">
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary">polasp</p>
                  <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">a carregar...</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
