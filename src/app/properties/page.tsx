"use client";

import { useState, useMemo } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { PropertyCard } from '@/components/properties/PropertyCard';
import { MOCK_PROPERTIES } from '@/lib/mock-data';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, SlidersHorizontal, MapPin } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function PropertiesPage() {
  const searchParams = useSearchParams();
  const initialType = searchParams.get('type') || 'todos';
  
  const [searchTerm, setSearchTerm] = useState('');
  const [propertyType, setPropertyType] = useState(initialType);

  const filteredProperties = useMemo(() => {
    return MOCK_PROPERTIES.filter(prop => {
      const matchesSearch = prop.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           prop.location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = propertyType === 'todos' || prop.type === propertyType;
      return matchesSearch && matchesType;
    });
  }, [searchTerm, propertyType]);

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <Navbar />
      
      <main className="container px-4 mx-auto pt-6">
        <div className="flex flex-col gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold font-headline text-primary">Buscar Imóveis</h1>
            <p className="text-muted-foreground text-sm">Encontre o lugar ideal para construir sua história.</p>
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
                <h3 className="text-xl font-bold">Nenhum imóvel encontrado</h3>
                <p className="text-muted-foreground">Tente ajustar seus filtros ou termos de pesquisa.</p>
                <Button variant="link" onClick={() => {setSearchTerm(''); setPropertyType('todos');}}>
                  Limpar todos os filtros
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
