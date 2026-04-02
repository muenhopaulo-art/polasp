
"use client";

import { useState, useEffect, useRef, useMemo } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { PropertyCard } from '@/components/properties/PropertyCard';
import { Button } from '@/components/ui/button';
import { Search, MapPin, Building2, LandPlot, ArrowRight, Home as HomeIcon, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import { Property } from '@/types/property';

export default function Home() {
  const db = useFirestore();
  const [multiplier, setMultiplier] = useState(1);
  const loaderRef = useRef<HTMLDivElement>(null);

  // Buscar imóveis publicados (limite aumentado para ter uma base para o loop)
  const featuredQuery = useMemoFirebase(() => {
    return query(
      collection(db, 'public_imoveis'), 
      where('isPublished', '==', true),
      limit(20)
    );
  }, [db]);

  const { data: properties, isLoading } = useCollection<Property>(featuredQuery);

  // Lógica de Scroll Infinito com Repetição
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoading && properties && properties.length > 0) {
          // Quando atinge o fundo, aumenta o multiplicador para repetir a lista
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

  // Criar a lista expandida (repetida) para o scroll infinito
  const infiniteProperties = useMemo(() => {
    if (!properties) return [];
    const repeatedList = [];
    for (let i = 0; i < multiplier; i++) {
      repeatedList.push(...properties);
    }
    return repeatedList;
  }, [properties, multiplier]);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-[500px] md:h-[600px] flex items-center justify-center overflow-hidden bg-muted py-12 md:py-0">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://picsum.photos/seed/angola-land/1920/1080" 
            alt="Terrenos em Angola" 
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        </div>
        
        <div className="container relative z-10 px-4 mx-auto text-center space-y-6 md:space-y-8">
          <div className="space-y-4 max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-7xl font-bold font-headline tracking-tight text-primary leading-tight">
              Seu Futuro Lar em <span className="text-accent">Angola</span> Começa Aqui
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground font-body px-4">
              Encontre terrenos exclusivos e casas prontas ou inacabadas com planos de pagamento parcelado.
            </p>
          </div>

          <div className="max-w-4xl mx-auto bg-card p-3 rounded-2xl shadow-2xl border flex flex-col md:flex-row gap-3">
            <div className="flex-1 flex items-center px-4 gap-3 border-b md:border-b-0 md:border-r pb-3 md:pb-0">
              <MapPin className="text-accent h-5 w-5 shrink-0" />
              <input 
                type="text" 
                placeholder="Onde você quer morar?" 
                className="w-full bg-transparent border-none focus:ring-0 outline-none h-10 md:h-12 text-base md:text-lg"
              />
            </div>
            <div className="flex-1 flex items-center px-4 gap-3 pb-3 md:pb-0">
              <Building2 className="text-accent h-5 w-5 shrink-0" />
              <select className="w-full bg-transparent border-none focus:ring-0 outline-none h-10 md:h-12 text-base md:text-lg appearance-none">
                <option>Tipo de Imóvel</option>
                <option value="terreno">Terreno</option>
                <option value="casa inacabada">Casa Inacabada</option>
                <option value="casa acabada">Casa Acabada</option>
              </select>
            </div>
            <Button asChild className="h-12 md:h-14 px-8 bg-primary hover:bg-primary/90 rounded-xl text-lg font-bold gap-2 w-full md:w-auto">
              <Link href="/properties">
                <Search className="h-5 w-5" /> Buscar
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 md:py-20 container px-4 mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8">
          <Link href="/properties?type=terreno" className="group relative h-48 md:h-64 rounded-2xl md:rounded-3xl overflow-hidden shadow-lg md:shadow-xl">
            <img src="https://picsum.photos/seed/land/800/400" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Terrenos" />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
            <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8 text-white">
              <LandPlot className="h-8 w-8 md:h-10 md:w-10 mb-2 text-accent" />
              <h2 className="text-2xl md:text-3xl font-bold font-headline">Terrenos</h2>
              <p className="text-sm md:text-base opacity-90">Lotes prontos para construir.</p>
            </div>
          </Link>
          <Link href="/properties?type=casa+inacabada" className="group relative h-48 md:h-64 rounded-2xl md:rounded-3xl overflow-hidden shadow-lg md:shadow-xl">
            <img src="https://picsum.photos/seed/unfinished/800/400" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Casas Inacabadas" />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
            <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8 text-white">
              <Building2 className="h-8 w-8 md:h-10 md:w-10 mb-2 text-accent" />
              <h2 className="text-2xl md:text-3xl font-bold font-headline">Inacabadas</h2>
              <p className="text-sm md:text-base opacity-90">Continue do seu jeito.</p>
            </div>
          </Link>
          <Link href="/properties?type=casa+acabada" className="group relative h-48 md:h-64 rounded-2xl md:rounded-3xl overflow-hidden shadow-lg md:shadow-xl">
            <img src="https://picsum.photos/seed/finishedhouse/800/400" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Casas Acabadas" />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
            <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8 text-white">
              <HomeIcon className="h-8 w-8 md:h-10 md:w-10 mb-2 text-accent" />
              <h2 className="text-2xl md:text-3xl font-bold font-headline">Casas Prontas</h2>
              <p className="text-sm md:text-base opacity-90">Mude-se hoje mesmo.</p>
            </div>
          </Link>
        </div>
      </section>

      {/* Featured Properties with Infinite Scroll & Repeat */}
      <section className="py-12 md:py-20 bg-muted/30">
        <div className="container px-4 mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 md:mb-10 gap-4">
            <div>
              <h2 className="text-2xl md:text-4xl font-bold font-headline text-primary">Novas Oportunidades</h2>
              <p className="text-sm md:text-base text-muted-foreground">Explora anúncios ilimitados para o teu futuro lar.</p>
            </div>
            <Link href="/properties" className="text-accent font-bold flex items-center gap-1 hover:underline">
              Ver todos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading && multiplier === 1 ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {infiniteProperties.length > 0 ? (
                infiniteProperties.map((prop, index) => (
                  // Usamos index + ID para evitar colisão de chaves na repetição
                  <PropertyCard key={`${prop.id}-${index}`} property={prop} />
                ))
              ) : (
                <div className="col-span-full text-center py-10 bg-white rounded-3xl border border-dashed">
                  <p className="text-muted-foreground">Nenhum imóvel disponível no momento.</p>
                </div>
              )}
            </div>
          )}

          {/* Elemento sentinela para o Scroll Infinito */}
          <div ref={loaderRef} className="h-20 flex items-center justify-center mt-10">
            {infiniteProperties.length > 0 && (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-6 w-6 animate-spin text-accent" />
                <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Carregando mais oportunidades...</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-white py-12 md:py-20 mt-auto hidden md:block">
        <div className="container px-4 mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2 space-y-6">
            <h2 className="text-3xl font-bold font-headline">LarAngola Imóveis</h2>
            <p className="text-primary-foreground/80 max-w-md">
              A maior plataforma especializada na aquisição de propriedades em Angola. Facilitamos a compra através de tecnologia e confiança.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-bold font-headline mb-4">Links Rápidos</h3>
            <ul className="space-y-2 text-primary-foreground/80">
              <li><Link href="/properties" className="hover:text-white transition-colors">Buscar Imóveis</Link></li>
              <li><Link href="/publish" className="hover:text-white transition-colors">Publicar Imóvel</Link></li>
              <li><Link href="/profile" className="hover:text-white transition-colors">Minha Conta</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xl font-bold font-headline mb-4">Contato</h3>
            <ul className="space-y-2 text-primary-foreground/80">
              <li>Luanda, Angola</li>
              <li>contato@larangola.ao</li>
              <li>+244 923 000 000</li>
            </ul>
          </div>
        </div>
        <div className="container px-4 mx-auto mt-20 pt-8 border-t border-white/10 text-center text-primary-foreground/60 text-sm">
          © {new Date().getFullYear()} LarAngola Imóveis. Todos os direitos reservados.
        </div>
      </footer>
    </div>
  );
}
