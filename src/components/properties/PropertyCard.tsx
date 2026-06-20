
import Image from 'next/image';
import Link from 'next/link';
import { Property } from '@/types/property';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Maximize2, Banknote, Calendar, Key, Landmark } from 'lucide-react';

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const isRental = property.transactionType === 'arrendamento';
  
  const formattedPrice = new Intl.NumberFormat('pt-AO', {
    style: 'currency',
    currency: 'AOA',
  }).format(property.price);

  return (
    <Link href={`/property-detail?id=${property.id}`}>
      <Card className="overflow-hidden h-full group transition-all duration-300 hover:shadow-2xl border-none bg-white rounded-[2rem]">
        <div className="relative aspect-[4/3] overflow-hidden">
          <Image
            src={property.images[0]}
            alt={property.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            data-ai-hint={property.type === 'terreno' ? 'land plot' : 'modern house'}
          />
          <div className="absolute top-3 left-3 flex gap-2">
            <Badge className="bg-primary text-white capitalize border-none px-3 py-1 font-black text-[10px]">
              {property.type}
            </Badge>
            <Badge className={`border-none px-3 py-1 font-black text-[10px] ${isRental ? 'bg-blue-600 text-white' : 'bg-emerald-600 text-white'}`}>
              {isRental ? 'Arrendamento' : 'Venda'}
            </Badge>
          </div>
          {property.paymentTerms?.allowInstallments && !isRental && (
            <Badge className="absolute top-3 right-3 bg-accent text-white border-none font-black text-[10px]">
              Parcelado
            </Badge>
          )}
        </div>
        <CardContent className="p-5">
          <h3 className="text-lg font-black font-headline mb-2 group-hover:text-primary transition-colors uppercase tracking-tight line-clamp-1">
            {property.title}
          </h3>
          <div className="flex items-center text-slate-500 text-xs font-bold mb-4">
            <MapPin className="h-3 w-3 mr-1 text-accent" />
            {property.location}
          </div>
          <div className="flex items-center gap-4 text-xs font-black uppercase text-slate-400">
            <div className="flex items-center gap-1.5">
              <Maximize2 className="h-4 w-4 text-primary" />
              {property.sizeInSquareMeters} m²
            </div>
            {isRental ? (
              <div className="flex items-center gap-1.5 text-blue-600">
                <Key className="h-4 w-4" />
                Contrato
              </div>
            ) : property.paymentTerms?.allowInstallments && (
              <div className="flex items-center gap-1.5 text-accent">
                <Calendar className="h-4 w-4" />
                Planos Flex
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="px-5 pb-5 pt-0 flex justify-between items-center">
          <div className="text-xl font-black text-primary">
            {formattedPrice}
            {isRental && <span className="text-xs font-bold text-slate-400 ml-1 uppercase">/mês</span>}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
