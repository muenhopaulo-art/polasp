import { Navbar } from '@/components/layout/Navbar';
import { MOCK_PROPERTIES } from '@/lib/mock-data';
import { PropertySimulator } from '@/components/properties/PropertySimulator';
import { Badge } from '@/components/ui/badge';
import { MapPin, Maximize2, Share2, Heart, Phone, Mail, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { notFound } from 'next/navigation';

export default async function PropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = MOCK_PROPERTIES.find(p => p.id === id);

  if (!property) {
    notFound();
  }

  const formattedPrice = new Intl.NumberFormat('pt-AO', {
    style: 'currency',
    currency: 'AOA',
  }).format(property.price);

  return (
    <div className="min-h-screen pb-20">
      <Navbar />
      
      <main className="container px-4 mx-auto pt-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-8">
          <div className="space-y-2">
            <div className="flex gap-2 mb-2">
              <Badge className="bg-primary text-white capitalize">{property.type}</Badge>
              {property.paymentTerms.allowInstallments && (
                <Badge className="bg-accent text-white">Aceita Parcelamento</Badge>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold font-headline text-primary">{property.title}</h1>
            <div className="flex items-center text-muted-foreground">
              <MapPin className="h-4 w-4 mr-1 text-accent" />
              {property.location}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="icon" className="rounded-full"><Share2 className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" className="rounded-full"><Heart className="h-4 w-4" /></Button>
            <div className="text-right hidden md:block">
              <p className="text-sm text-muted-foreground">Preço à vista</p>
              <p className="text-3xl font-bold text-primary">{formattedPrice}</p>
            </div>
          </div>
        </div>

        {/* Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12 h-[300px] md:h-[500px]">
          <div className="md:col-span-3 relative rounded-2xl overflow-hidden shadow-lg border">
            <img src={property.images[0]} className="w-full h-full object-cover" alt={property.title} />
          </div>
          <div className="hidden md:flex flex-col gap-4">
            <div className="flex-1 relative rounded-xl overflow-hidden border">
              <img src="https://picsum.photos/seed/pdetail1/400/300" className="w-full h-full object-cover" alt="Detail 1" />
            </div>
            <div className="flex-1 relative rounded-xl overflow-hidden border">
              <img src="https://picsum.photos/seed/pdetail2/400/300" className="w-full h-full object-cover" alt="Detail 2" />
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-10">
            {/* Highlights */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-white p-6 rounded-2xl border shadow-sm">
              <div className="flex flex-col items-center text-center">
                <Maximize2 className="h-6 w-6 text-accent mb-2" />
                <span className="text-xs text-muted-foreground">Tamanho</span>
                <span className="font-bold">{property.sizeInSquareMeters} m²</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <Calendar className="h-6 w-6 text-accent mb-2" />
                <span className="text-xs text-muted-foreground">Publicado em</span>
                <span className="font-bold">Há 2 dias</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <Badge variant="outline" className="mb-2 text-primary border-primary">Vendedor Verificado</Badge>
                <span className="text-xs text-muted-foreground">Status</span>
                <span className="font-bold">Disponível</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <MapPin className="h-6 w-6 text-accent mb-2" />
                <span className="text-xs text-muted-foreground">Zona</span>
                <span className="font-bold">Urbana</span>
              </div>
            </div>

            {/* Description */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold font-headline border-b pb-2">Descrição da Propriedade</h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
              <div className="pt-4">
                <h3 className="font-bold mb-3">Condição Atual:</h3>
                <Badge variant="secondary" className="text-base px-4 py-1">{property.currentCondition}</Badge>
              </div>
            </section>

            {/* Amenities */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold font-headline border-b pb-2">Características e Comodidades</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {property.amenities.map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-accent" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Seller Info */}
            <section className="bg-primary/5 p-8 rounded-3xl border border-primary/10 flex flex-col md:flex-row items-center gap-8">
              <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center text-primary text-4xl font-bold border-2 border-primary/20">
                {property.sellerName.charAt(0)}
              </div>
              <div className="flex-1 space-y-2 text-center md:text-left">
                <h3 className="text-2xl font-bold font-headline">{property.sellerName}</h3>
                <p className="text-muted-foreground">Vendedor registrado desde 2023</p>
                <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-2">
                  <Button className="bg-primary hover:bg-primary/90 gap-2">
                    <Phone className="h-4 w-4" /> {property.sellerPhone}
                  </Button>
                  <Button variant="outline" className="gap-2 border-primary/30 text-primary">
                    <Mail className="h-4 w-4" /> Enviar Mensagem
                  </Button>
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar / Simulator */}
          <div className="lg:col-span-1">
            <PropertySimulator property={property} />
            
            <div className="mt-8 p-6 bg-accent/10 rounded-2xl border border-accent/20">
              <h4 className="font-bold mb-2 flex items-center gap-2 text-accent">
                <MapPin className="h-4 w-4" /> Localização
              </h4>
              <p className="text-sm text-muted-foreground mb-4">
                Agende uma visita técnica para conhecer o terreno pessoalmente.
              </p>
              <Button variant="link" className="text-accent p-0 h-auto font-bold">Ver no Mapa →</Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}