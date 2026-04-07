"use client";

import { useState, useMemo, Suspense } from 'react'; // Adicionado Suspense
import { Navbar } from '@/components/layout/Navbar';
import { PropertyCard } from '@/components/properties/PropertyCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, SlidersHorizontal, MapPin, Loader2 } from 'lucide-react';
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

// 1. Criamos um componente interno para a lógica que usa searchParams
function PropertiesContent() {
  const searchParams = useSearchParams();
  const db = useFirestore();
  const initialType = searchParams.get('type') || 'todos';
  
  const [searchTerm, setSearchTerm] = useState('');
  const [propertyType, setPropertyType] = useState(initialType);

  const propertiesQuery = useMemoFirebase(() => {
    let q = collection(db, 'public_imoveis');
    let baseQuery = query(q, where('isPublished', '==', true), where('status', '==', 'disponivel'));
    
    if (propertyType !== 'todos') {
      return query(baseQuery, where('type', '==', propertyType));
    }
    return baseQuery;
  }, [db, propertyType]);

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
    <main className="container px-4 mx-auto pt-6">
      <div className="flex flex-col gap-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold font-headline text-primary">Buscar Imóveis</h1>
          <p className="text-muted-foreground text-sm">Encontre o lugar ideal para construir sua história em Angola.</p>
        </div>

        <div className="bg-card p-4 rounded-2xl shadow-sm border space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Pesquisar por bairro ou título..." 
              className="pl-10 h-12 bg-muted/30 border-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex flex-wrap gap-3">
            <div className="flex-1 min-w-[140px]">
              <Select value={propertyType} onValueChange={setPropertyType}>
                <SelectTrigger className="h-10 bg-muted/30 border-none">
                  <SelectValue placeholder="Tipo de Imóvel" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os tipos</SelectItem>
                  <SelectItem value="terreno">Terrenos</SelectItem>
                  <SelectItem value="casa inacabada">Casas Inacabadas</SelectItem>
                  <SelectItem value="casa acabada">Casas Acabadas</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" className="gap-2 border-primary/20 text-primary">
              <SlidersHorizontal className="h-4 w-4" /> Filtros
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="h-10 w-10 text-primary animate-spin" />
            <p className="text-muted-foreground animate-pulse">Carregando imóveis disponíveis...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProperties.length > 0 ? (
              filteredProperties.map(prop => (
                <PropertyCard key={prop.id} property={prop} />
              ))
            ) : (
              <div className="col-span-full py-20 text-center space-y-4">
                <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mx-auto">
                  <MapPin className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-bold">Nenhum imóvel disponível</h3>
                <p className="text-muted-foreground">Todos os imóveis nesta categoria podem estar sob negociação no momento.</p>
                <Button variant="link" onClick={() => {setSearchTerm(''); setPropertyType('todos');}}>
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

// 2. O export default agora envolve tudo em Suspense para proteger o build
export default function PropertiesPage() {
  return (
    <div className="min-h-screen bg-muted/20 pb-20">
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