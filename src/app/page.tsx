
"use client";

import { useState, useEffect, useRef, useMemo } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { PropertyCard } from '@/components/properties/PropertyCard';
import { Button } from '@/components/ui/button';
import { Search, MapPin, Building2, LandPlot, ArrowRight, Home as HomeIcon, Loader2, Key, Landmark } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import { Property } from '@/types/property';

export default function Home() {
  const db = useFirestore();
  const [multiplier, setMultiplier] = useState(1);
  const loaderRef = useRef<HTMLDivElement>(null);

  // Buscar imóveis publicados e DISPONÍVEIS
  const featuredQuery = useMemoFirebase(() => {
    return query(
      collection(db, 'public_imoveis'), 
      where('isPublished', '==', true),
      where('status', '==', 'disponivel'),
      limit(20)
    );
  }, [db]);

  const { data: properties, isLoading } = useCollection<Property>(featuredQuery);

  // Lógica de Scroll Infinito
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
      <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden py-12 md:py-0">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://picsum.photos/seed/angola-luanda/1920/1080" 
            alt="polasp Angola" 
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-slate-50/20 to-transparent" />
        </div>
        
        <div className="container relative z-10 px-4 mx-auto text-center space-y-10">
          <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-6 duration-700">
            <h1 className="text-5xl md:text-8xl font-black font-headline tracking-tighter text-slate-900 leading-[0.9] uppercase">
              O Teu Futuro em <span className="text-primary">Angola</span>
            </h1>
            <p className="text-lg md:text-2xl text-slate-600 font-medium px-4 max-w-2xl mx-auto leading-relaxed">
              Encontra terrenos e casas para <span className="text-primary font-black">comprar</span> ou <span className="text-blue-600 font-black">arrendar</span> com total transparência no polasp.
            </p>
          </div>

          <div className="max-w-5xl mx-auto bg-white p-4 rounded-[2.5rem] shadow-2xl border-none flex flex-col md:flex-row gap-4 animate-in fade-in zoom-in duration-700 delay-200">
            <div className="flex-1 flex items-center px-6 gap-4 border-b md:border-b-0 md:border-r pb-4 md:pb-0">
              <MapPin className="text-primary h-6 w-6 shrink-0" />
              <input 
                type="text" 
                placeholder="Qual zona procura?" 
                className="w-full bg-transparent border-none focus:ring-0 outline-none h-12 text-lg font-bold"
              />
            </div>
            <div className="flex-1 flex items-center px-6 gap-4">
              <Key className="text-blue-600 h-6 w-6 shrink-0" />
              <select className="w-full bg-transparent border-none focus:ring-0 outline-none h-12 text-lg font-bold appearance-none cursor-pointer">
                <option value="venda">Quero Comprar</option>
                <option value="arrendamento">Quero Arrendar</option>
              </select>
            </div>
            <Button asChild className="h-16 px-12 bg-primary hover:bg-primary/90 rounded-2xl text-lg font-black uppercase tracking-tighter gap-3 w-full md:w-auto shadow-xl shadow-primary/20">
              <Link href="/properties">
                <Search className="h-6 w-6" /> Procurar
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 container px-4 mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link href="/properties?transaction=venda&type=terreno" className="group relative h-72 rounded-[2.5rem] overflow-hidden shadow-xl">
            <img src="https://picsum.photos/seed/land-angola/800/600" className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Terrenos" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-end p-8 text-white">
              <LandPlot className="h-10 w-10 mb-2 text-primary" />
              <h2 className="text-2xl font-black font-headline uppercase">Terrenos</h2>
              <p className="text-xs font-bold opacity-80 uppercase tracking-widest">Para Venda</p>
            </div>
          </Link>
          <Link href="/properties?transaction=venda&type=casa+inacabada" className="group relative h-72 rounded-[2.5rem] overflow-hidden shadow-xl">
            <img src="https://picsum.photos/seed/house-unfinished/800/600" className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Casas Inacabadas" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-end p-8 text-white">
              <Building2 className="h-10 w-10 mb-2 text-primary" />
              <h2 className="text-2xl font-black font-headline uppercase">Inacabadas</h2>
              <p className="text-xs font-bold opacity-80 uppercase tracking-widest">Planos de Pagamento</p>
            </div>
          </Link>
          <Link href="/properties?transaction=arrendamento" className="group relative h-72 rounded-[2.5rem] overflow-hidden shadow-xl">
            <img src="https://picsum.photos/seed/rent-house/800/600" className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Arrendar" />
            <div className="absolute inset-0 bg-gradient-to-t from-blue-900/80 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-end p-8 text-white">
              <Key className="h-10 w-10 mb-2 text-white" />
              <h2 className="text-2xl font-black font-headline uppercase">Arrendar</h2>
              <p className="text-xs font-bold opacity-80 uppercase tracking-widest">Novas Ofertas</p>
            </div>
          </Link>
          <Link href="/publish" className="group relative h-72 rounded-[2.5rem] overflow-hidden shadow-xl bg-slate-900 border-4 border-dashed border-slate-800">
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center rotate-3 group-hover:rotate-0 transition-transform">
                <Landmark className="h-8 w-8 text-white" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-black font-headline text-white uppercase">Vender/Alugar</h2>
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
              <h2 className="text-4xl md:text-5xl font-black font-headline text-slate-900 uppercase tracking-tighter">Últimas do polasp</h2>
              <p className="text-slate-500 font-medium">Novas oportunidades a cada hora para o teu futuro lar.</p>
            </div>
            <Link href="/properties" className="text-primary font-black uppercase text-xs tracking-widest flex items-center gap-2 hover:gap-4 transition-all bg-slate-50 px-8 py-4 rounded-2xl">
              Ver Tudo <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading && multiplier === 1 ? (
            <div className="flex flex-col items-center justify-center py-40 gap-6">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">Sincronizando com Angola...</p>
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
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-[10px] uppercase font-black tracking-widest text-slate-300">Carregando mais do polasp...</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-24 hidden md:block">
        <div className="container px-4 mx-auto grid grid-cols-1 md:grid-cols-4 gap-16">
          <div className="col-span-1 md:col-span-2 space-y-8">
            <h2 className="text-5xl font-black font-headline text-primary uppercase tracking-tighter">polasp</h2>
            <p className="text-slate-400 max-w-md font-medium leading-relaxed">
              A plataforma polasp é líder na intermediação segura de terrenos e casas em Angola. Facilitamos a compra e o arrendamento através de tecnologia e confiança absoluta.
            </p>
            <div className="flex gap-4">
              <div className="h-12 w-12 bg-slate-800 rounded-xl"></div>
              <div className="h-12 w-12 bg-slate-800 rounded-xl"></div>
              <div className="h-12 w-12 bg-slate-800 rounded-xl"></div>
            </div>
          </div>
          <div>
            <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-8">Navegação</h3>
            <ul className="space-y-4 text-slate-300 font-bold uppercase text-[11px]">
              <li><Link href="/properties" className="hover:text-primary transition-colors">Buscar Imóveis</Link></li>
              <li><Link href="/publish" className="hover:text-primary transition-colors">Publicar no polasp</Link></li>
              <li><Link href="/profile" className="hover:text-primary transition-colors">Minha Conta</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-8">Suporte</h3>
            <ul className="space-y-4 text-slate-300 font-bold uppercase text-[11px]">
              <li>Luanda, Angola</li>
              <li>ajuda@polasp.ao</li>
              <li>+244 923 000 000</li>
            </ul>
          </div>
        </div>
        <div className="container px-4 mx-auto mt-24 pt-12 border-t border-slate-800 text-center text-slate-500 text-[10px] font-black uppercase tracking-widest">
          © {new Date().getFullYear()} polasp. Segurança e Transparência Imobiliária.
        </div>
      </footer>
    </div>
  );
}
