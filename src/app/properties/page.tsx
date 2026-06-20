
"use client";

import { useState, useMemo, Suspense } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { PropertyCard } from '@/components/properties/PropertyCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, SlidersHorizontal, MapPin, Loader2, Key, Landmark } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Property, TransactionType } from '@/types/property';

function PropertiesContent() {
  const searchParams = useSearchParams();
  const db = useFirestore();
  const initialType = searchParams.get('type') || 'todos';
  const initialTransaction = (searchParams.get('transaction') as TransactionType) || 'venda';
  
  const [searchTerm, setSearchTerm] = useState('');
  const [propertyType, setPropertyType] = useState(initialType);
  const [transactionType, setTransactionType] = useState<TransactionType | 'todos'>(initialTransaction);

  const propertiesQuery = useMemoFirebase(() => {
    let q = collection(db, 'public_imoveis');
    let baseQuery = query(q, where('isPublished', '==', true), where('status', '==', 'disponivel'));
    
    if (transactionType !== 'todos' && propertyType !== 'todos') {
      return query(baseQuery, where('transactionType', '==', transactionType), where('type', '==', propertyType));
    } else if (transactionType !== 'todos') {
      return query(baseQuery, where('transactionType', '==', transactionType));
    } else if (propertyType !== 'todos') {
      return query(baseQuery, where('type', '==', propertyType));
    }
    
    return baseQuery;
  }, [db, propertyType, transactionType]);

  const { data: properties, isLoading } = useCollection<Property>(propertiesQuery);

  const filteredProperties = useMemo(() => {
    if (!properties) return [];
    return properties.filter(prop => {
      const matchesSearch = prop.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            prop.location?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  }, [searchTerm, properties]);

  return (
    <main className="container px-4 mx-auto pt-8">
      <div className="max-w-6xl mx-auto flex flex-col gap-8">
        <div className="space-y-3">
          <h1 className="text-3xl md:text-5xl font-black font-headline text-slate-900 uppercase tracking-tighter">Explorar Montra</h1>
          <p className="text-slate-500 text-sm font-medium">As melhores oportunidades imobiliárias em Angola, agora ao seu alcance.</p>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-xl border-none space-y-6">
          <div className="flex flex-col md:flex-row gap-6">
            <Tabs 
              value={transactionType} 
              onValueChange={(v) => setTransactionType(v as any)} 
              className="w-full md:w-auto"
            >
              <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full md:w-auto">
                <TabsTrigger value="venda" className="rounded-xl px-8 h-12 font-black uppercase text-[10px] data-[state=active]:bg-primary data-[state=active]:text-white">
                  <Landmark className="h-3 w-3 mr-2" /> Comprar
                </TabsTrigger>
                <TabsTrigger value="arrendamento" className="rounded-xl px-8 h-12 font-black uppercase text-[10px] data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                  <Key className="h-3 w-3 mr-2" /> Arrendar
                </TabsTrigger>
                <TabsTrigger value="todos" className="rounded-xl px-8 h-12 font-black uppercase text-[10px] data-[state=active]:bg-slate-900 data-[state=active]:text-white">
                  Tudo
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
              <Input 
                placeholder="Bairro, cidade ou título..." 
                className="pl-12 h-14 bg-slate-50 border-none rounded-2xl font-bold placeholder:text-slate-300"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <Select value={propertyType} onValueChange={setPropertyType}>
              <SelectTrigger className="h-12 w-full md:w-48 bg-slate-50 border-none rounded-xl font-black uppercase text-[10px] tracking-widest px-6">
                <SelectValue placeholder="Tipo de Imóvel" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-none shadow-2xl">
                <SelectItem value="todos">Todos os tipos</SelectItem>
                <SelectItem value="terreno">Terrenos</SelectItem>
                <SelectItem value="casa inacabada">Casas Inacabadas</SelectItem>
                <SelectItem value="casa acabada">Casas Acabadas</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" className="h-12 flex-1 md:flex-none gap-2 border-slate-200 text-slate-900 font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-slate-50">
              <SlidersHorizontal className="h-4 w-4" /> Mais Filtros
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-6">
            <Loader2 className="h-12 w-12 text-primary animate-spin" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-300 animate-pulse">Sincronizando montra polasp...</p>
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
                <Button variant="link" className="text-primary font-black uppercase text-[10px] tracking-widest" onClick={() => {setSearchTerm(''); setPropertyType('todos'); setTransactionType('todos');}}>
                  Limpar todos os filtros
                </Button>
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
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }>
        <PropertiesContent />
      </Suspense>
    </div>
  );
}
