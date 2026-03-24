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
    <div className="min-h-screen pb-32 md:pb-20">
      <Navbar />
      
      <main className="container px-4 mx-auto pt-6 md:pt-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6 md:mb-8">
          <div className="space-y-2 w-full">
            <div className="flex flex-wrap gap-2 mb-2">
              <Badge className="bg-primary text-white capitalize">{property.type}</Badge>
              {property.paymentTerms.allowInstallments && (
                <Badge className="bg-accent text-white">Aceita Parcelamento</Badge>
              )}
            </div>
            <h1 className="text-2xl md:text-4xl font-bold font-headline text-primary">{property.title}</h1>
            <div className="flex items-center text-muted-foreground text-sm">
              <MapPin className="h-4 w-4 mr-1 text-accent shrink-0" />
              {property.location}
            </div>
          </div>
          
          <div className="flex md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-3">
            <div className="flex gap-2">
              <Button variant="outline" size="icon" className="rounded-full h-10 w-10"><Share2 className="h-4 w-4" /></Button>
              <Button variant="outline" size="icon" className="rounded-full h-10 w-10"><Heart className="h-4 w-4" /></Button>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Preço à vista</p>
              <p className="text-2xl md:text-3xl font-bold text-primary">{formattedPrice}</p>
            </div>
          </div>
        </div>

        {/* Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-4 mb-8 md:mb-12">
          <div className="md:col-span-3 relative rounded-xl md:rounded-2xl overflow-hidden shadow-md aspect-video md:aspect-auto md:h-[500px]">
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
          <div className="lg:col-span-2 space-y-8 md:space-y-10">
            {/* Highlights */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 bg-white p-4 md:p-6 rounded-2xl border shadow-sm">
              <div className="flex flex-col items-center text-center">
                <Maximize2 className="h-5 w-5 md:h-6 md:w-6 text-accent mb-2" />
                <span className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-wider">Tamanho</span>
                <span className="font-bold text-sm md:text-base">{property.sizeInSquareMeters} m²</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <Calendar className="h-5 w-5 md:h-6 md:w-6 text-accent mb-2" />
                <span className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-wider">Publicado</span>
                <span className="font-bold text-sm md:text-base">Há 2 dias</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="h-5 md:h-6 flex items-center mb-2">
                  <Badge variant="outline" className="text-[9px] md:text-[10px] text-primary border-primary px-1.5 h-auto">Verificado</Badge>
                </div>
                <span className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-wider">Vendedor</span>
                <span className="font-bold text-sm md:text-base">Premium</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <MapPin className="h-5 w-5 md:h-6 md:w-6 text-accent mb-2" />
                <span className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-wider">Zona</span>
                <span className="font-bold text-sm md:text-base">Urbana</span>
              </div>
            </div>

            {/* Description */}
            <section className="space-y-4">
              <h2 className="text-xl md:text-2xl font-bold font-headline border-b pb-2">Descrição</h2>
              <p className="text-muted-foreground text-sm md:text-base leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
              <div className="pt-2">
                <h3 className="font-bold mb-2 text-sm">Condição Atual:</h3>
                <Badge variant="secondary" className="text-xs md:text-sm px-3 py-1">{property.currentCondition}</Badge>
              </div>
            </section>

            {/* Amenities */}
            <section className="space-y-4">
              <h2 className="text-xl md:text-2xl font-bold font-headline border-b pb-2">Características</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {property.amenities.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm md:text-base">
                    <div className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Seller Info (Desktop) */}
            <section className="hidden md:flex bg-primary/5 p-8 rounded-3xl border border-primary/10 flex-col md:flex-row items-center gap-8">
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
            
            <div className="mt-6 md:mt-8 p-5 md:p-6 bg-accent/10 rounded-2xl border border-accent/20">
              <h4 className="font-bold mb-2 flex items-center gap-2 text-accent text-sm md:text-base">
                <MapPin className="h-4 w-4" /> Localização e Visitas
              </h4>
              <p className="text-xs md:text-sm text-muted-foreground mb-4">
                Agende uma visita técnica para conhecer o terreno pessoalmente e validar a documentação.
              </p>
              <Button variant="link" className="text-accent p-0 h-auto font-bold text-sm">Ver no Mapa →</Button>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Sticky CTA */}
      <div className="md:hidden fixed bottom-[64px] left-0 right-0 bg-background/80 backdrop-blur-lg border-t p-4 z-40 flex gap-3">
        <Button className="flex-1 bg-primary h-12 rounded-xl gap-2 font-bold shadow-lg shadow-primary/20">
          <Phone className="h-4 w-4" /> Ligar
        </Button>
        <Button variant="outline" className="flex-1 border-primary text-primary h-12 rounded-xl font-bold">
          Mensagem
        </Button>
      </div>
    </div>
  );
}
