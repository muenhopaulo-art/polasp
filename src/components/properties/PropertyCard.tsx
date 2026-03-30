
import Image from 'next/image';
import Link from 'next/link';
import { Property } from '@/types/property';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Maximize2, Banknote, Calendar } from 'lucide-react';

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const formattedPrice = new Intl.NumberFormat('pt-AO', {
    style: 'currency',
    currency: 'AOA',
  }).format(property.price);

  return (
    <Link href={`/property-detail?id=${property.id}`}>
      <Card className="overflow-hidden h-full group transition-all duration-300 hover:shadow-lg border-muted">
        <div className="relative aspect-[4/3] overflow-hidden">
          <Image
            src={property.images[0]}
            alt={property.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            data-ai-hint={property.type === 'terreno' ? 'land plot' : 'unfinished house'}
          />
          <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground capitalize">
            {property.type}
          </Badge>
          {property.paymentTerms.allowInstallments && (
            <Badge className="absolute top-3 right-3 bg-accent text-white">
              Parcelado
            </Badge>
          )}
        </div>
        <CardContent className="p-4">
          <h3 className="text-lg font-bold font-headline mb-1 group-hover:text-primary transition-colors">
            {property.title}
          </h3>
          <div className="flex items-center text-muted-foreground text-sm mb-3">
            <MapPin className="h-3 w-3 mr-1 text-accent" />
            {property.location}
          </div>
          <div className="flex items-center gap-4 text-sm font-medium">
            <div className="flex items-center gap-1">
              <Maximize2 className="h-4 w-4 text-primary" />
              {property.sizeInSquareMeters} m²
            </div>
            {property.paymentTerms.allowInstallments && (
              <div className="flex items-center gap-1 text-accent">
                <Calendar className="h-4 w-4" />
                Até {property.paymentTerms.maxDurationMonths} meses
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-0 flex justify-between items-center border-t mt-2">
          <div className="text-xl font-bold text-primary">
            {formattedPrice}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
