"use client";

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { PropertySimulator } from '@/components/properties/PropertySimulator';
import { Badge } from '@/components/ui/badge';
import { MapPin, Maximize2, Share2, Heart, Phone, Mail, Calendar, MessageCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Property } from '@/types/property';

function PropertyDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const db = useFirestore();
  
  const propertyRef = useMemoFirebase(() => {
    return id ? doc(db, 'public_imoveis', id) : null;
  }, [db, id]);

  const { data: property, isLoading } = useDoc<Property>(propertyRef);

  if (!id) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">ID do imóvel não fornecido.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-muted-foreground animate-pulse">Buscando detalhes do imóvel...</p>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Imóvel não encontrado.</p>
      </div>
    );
  }

  const formattedPrice = new Intl.NumberFormat('pt-AO', {
    style: 'currency',
    currency: 'AOA',
  }).format(property.price);

  return (
    <div className="min-h-screen pb-32 md:pb-20">
      <Navbar />
      
      <main className="container px-4 mx-auto pt-6 md:pt-8">
        <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6 md:mb-8">
          <div className="space-y-2 w-full">
            <div className="flex flex-wrap gap-2 mb-2">
              <Badge className="bg-primary text-white capitalize">{property.type}</Badge>
              {property.paymentTerms.allowInstallments && (
                <Badge className="bg-accent text-white">Parcelamento OK</Badge>
              )}
              {property.allowNegotiation ? (
                <Badge variant="outline" className="border-green-500 text-green-600 font-bold bg-green-50">
                  <MessageCircle className="h-3 w-3 mr-1" /> Negociável
                </Badge>
              ) : (
                <Badge variant="outline" className="border-muted-foreground text-muted-foreground font-bold">
                  Preço Fixo
                </Badge>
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
              <p className="text-xs text-muted-foreground">Preço Final</p>
              <p className="text-2xl md:text-3xl font-bold text-primary">{formattedPrice}</p>
            </div>
          </div>
        </div>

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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
          <div className="lg:col-span-2 space-y-8 md:space-y-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 bg-white p-4 md:p-6 rounded-2xl border shadow-sm">
              <div className="flex flex-col items-center text-center">
                <Maximize2 className="h-5 w-5 md:h-6 md:w-6 text-accent mb-2" />
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Tamanho</span>
                <span className="font-bold text-sm md:text-base">{property.sizeInSquareMeters} m²</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <Calendar className="h-5 w-5 md:h-6 md:w-6 text-accent mb-2" />
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Status</span>
                <span className="font-bold text-sm md:text-base">Ativo</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="h-5 md:h-6 flex items-center mb-2">
                  <Badge variant="outline" className="text-[9px] text-primary border-primary h-auto">Verificado</Badge>
                </div>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Vendedor</span>
                <span className="font-bold text-sm md:text-base">Confiavel</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <MapPin className="h-5 w-5 md:h-6 md:w-6 text-accent mb-2" />
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Zona</span>
                <span className="font-bold text-sm md:text-base">Angola</span>
              </div>
            </div>

            <section className="space-y-4">
              <h2 className="text-xl md:text-2xl font-bold font-headline border-b pb-2">Descrição da Propriedade</h2>
              <p className="text-muted-foreground text-sm md:text-base leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
              <div className="pt-2">
                <h3 className="font-bold mb-2 text-sm">Estado do Imóvel:</h3>
                <Badge variant="secondary" className="text-xs md:text-sm px-3 py-1">{property.currentCondition}</Badge>
              </div>
            </section>

            <section className="bg-primary/5 p-6 md:p-8 rounded-3xl border border-primary/10 flex flex-col md:flex-row items-center gap-6 md:gap-8">
              <div className="h-20 w-20 md:h-24 md:w-24 rounded-full bg-primary/10 flex items-center justify-center text-primary text-3xl md:text-4xl font-bold border-2 border-primary/20">
                {property.sellerName?.charAt(0) || 'V'}
              </div>
              <div className="flex-1 space-y-2 text-center md:text-left">
                <h3 className="text-xl md:text-2xl font-bold font-headline">{property.sellerName || 'Vendedor'}</h3>
                <p className="text-muted-foreground text-sm">Agente responsável por este anúncio</p>
                <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-2">
                  <Button className="bg-primary hover:bg-primary/90 gap-2 h-10 px-4 text-sm">
                    <Phone className="h-4 w-4" /> {property.sellerPhone || 'Ver Telefone'}
                  </Button>
                  <Button variant="outline" className="gap-2 border-primary/30 text-primary h-10 px-4 text-sm">
                    <Mail className="h-4 w-4" /> Enviar Mensagem
                  </Button>
                </div>
              </div>
            </section>
          </div>

          <div className="lg:col-span-1">
            <PropertySimulator property={property} />
          </div>
        </div>
      </main>

      <div className="md:hidden fixed bottom-[64px] left-0 right-0 bg-background/80 backdrop-blur-lg border-t p-4 z-40 flex gap-3">
        <Button className="flex-1 bg-primary h-12 rounded-xl gap-2 font-bold shadow-lg">
          <Phone className="h-4 w-4" /> Ligar
        </Button>
        <Button variant="outline" className="flex-1 border-primary text-primary h-12 rounded-xl font-bold">
          Mensagem
        </Button>
      </div>
    </div>
  );
}

export default function PropertyDetailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    }>
      <PropertyDetailContent />
    </Suspense>
  );
}
