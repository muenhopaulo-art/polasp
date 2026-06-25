
"use client";

import { useState, useMemo, Suspense } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { PropertyCard } from '@/components/properties/PropertyCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, SlidersHorizontal, MapPin, Loader2, Key, Landmark, Banknote } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Property } from '@/types/property';
import { PROVINCIAS_ANGOLA } from '@/lib/constants';

function PropertiesContent() {
  const searchParams = useSearchParams();
  const db = useFirestore();
  const initialType = searchParams.get('type') || 'todos';
  const initialProvince = searchParams.get('province') || 'todos';
  
  const [searchTerm, setSearchTerm] = useState('');
  const [propertyType, setPropertyType] = useState(initialType);
  const [province, setProvince] = useState(initialProvince);
  const [maxPrice, setMaxPrice] = useState<string>('');

  const propertiesQuery = useMemoFirebase(() => {
    let q = collection(db, 'public_imoveis');
    let baseQuery = query(q, where('isPublished', '==', true), where('status', '==', 'disponivel'));
    
    // O Firestore tem limitações com múltiplos 'where' em campos diferentes se usarmos desigualdades,
    // então filtramos por tipo e província no servidor e preço no cliente para flexibilidade.
    if (province !== 'todos' && propertyType !== 'todos') {
      return query(baseQuery, where('province', '==', province), where('type', '==', propertyType));
    } else if (province !== 'todos') {
      return query(baseQuery, where('province', '==', province));
    } else if (propertyType !== 'todos') {
      return query(baseQuery, where('type', '==', propertyType));
    }
    
    return baseQuery;
  }, [db, propertyType, province]);

  const { data: properties, isLoading } = useCollection<Property>(propertiesQuery);

  const filteredProperties = useMemo(() => {
    if (!properties) return [];
    return properties.filter(prop => {
      const matchesSearch = prop.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            prop.location?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const priceVal = Number(maxPrice);
      const matchesPrice = !maxPrice || prop.price <= priceVal;

      return matchesSearch && matchesPrice;
    });
  }, [searchTerm, properties, maxPrice]);

  return (
    <main className="container px-4 mx-auto pt-8">
      <div className="max-w-6xl mx-auto flex flex-col gap-8">
        <div className="space-y-3">
          <h1 className="text-3xl md:text-5xl font-black font-headline text-slate-900 uppercase tracking-tighter">Explorar Montra</h1>
          <p className="text-slate-500 text-sm font-medium">Casas e apartamentos verificados em toda Angola.</p>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-xl border-none space-y-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
            <Input 
              placeholder="Pesquisar por bairro ou título..." 
              className="pl-12 h-14 bg-slate-50 border-none rounded-2xl font-bold placeholder:text-slate-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1">
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Província</span>
              <Select value={province} onValueChange={setProvince}>
                <SelectTrigger className="h-12 w-full bg-slate-50 border-none rounded-xl font-bold text-xs px-6">
                  <SelectValue placeholder="Onde?" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl max-h-60">
                  <SelectItem value="todos">Todas as Províncias</SelectItem>
                  {PROVINCIAS_ANGOLA.map(p => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Tipo de Imóvel</span>
              <Select value={propertyType} onValueChange={setPropertyType}>
                <SelectTrigger className="h-12 w-full bg-slate-50 border-none rounded-xl font-bold text-xs px-6">
                  <SelectValue placeholder="O quê?" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  <SelectItem value="todos">Todos os tipos</SelectItem>
                  <SelectItem value="casa">Casas / Vivendas</SelectItem>
                  <SelectItem value="apartamento">Apartamentos</SelectItem>
                  <SelectItem value="quarto">Quartos</SelectItem>
                  <SelectItem value="escritorio">Escritórios</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Renda Máxima (AOA)</span>
              <div className="relative">
                <Banknote className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                <Input 
                  type="number"
                  placeholder="Até..." 
                  className="pl-10 h-12 bg-slate-50 border-none rounded-xl font-bold text-xs"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => {setSearchTerm(''); setPropertyType('todos'); setProvince('todos'); setMaxPrice('');}}
                className="h-12 w-full gap-2 border-slate-100 text-slate-400 font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-slate-50"
              >
                Limpar Filtros
              </Button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-3">
            <Loader2 className="h-12 w-12 text-primary animate-spin" />
            <div className="text-center">
              <p className="text-sm font-black uppercase tracking-widest text-primary">polasp</p>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">a carregar...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProperties.length > 0 ? (
              filteredProperties.map(prop => (
                <PropertyCard key={prop.id} property={prop} />
              ))
            ) : (
              <div className="col-span-full py-32 text-center space-y-6 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 p-8">
                <div className="h-24 w-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                  <MapPin className="h-12 w-12 text-slate-100" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-black uppercase tracking-tighter text-slate-900">Nenhum imóvel encontrado</h3>
                  <p className="text-slate-400 text-sm font-medium">Tente ajustar os filtros ou pesquisar noutra localização.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export default function PropertiesPage() {
  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <Navbar />
      <Suspense fallback={
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <div className="text-center">
            <p className="text-sm font-black uppercase tracking-widest text-primary">polasp</p>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">a carregar...</p>
          </div>
        </div>
      }>
        <PropertiesContent />
      </Suspense>
    </div>
  );
}
