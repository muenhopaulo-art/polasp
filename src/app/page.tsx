import { Navbar } from '@/components/layout/Navbar';
import { PropertyCard } from '@/components/properties/PropertyCard';
import { MOCK_PROPERTIES } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Search, MapPin, Building2, LandPlot, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden bg-muted">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://picsum.photos/seed/angola-land/1920/1080" 
            alt="Terrenos em Angola" 
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
        </div>
        
        <div className="container relative z-10 px-4 mx-auto text-center space-y-8">
          <div className="space-y-4 max-w-3xl mx-auto">
            <h1 className="text-5xl md:text-7xl font-bold font-headline tracking-tight text-primary">
              Seu Futuro Lar em <span className="text-accent">Angola</span> Começa Aqui
            </h1>
            <p className="text-xl text-muted-foreground font-body">
              Encontre terrenos exclusivos e casas inacabadas com planos de pagamento parcelado que cabem no seu bolso.
            </p>
          </div>

          <div className="max-w-4xl mx-auto bg-card p-2 rounded-2xl shadow-2xl border flex flex-col md:flex-row gap-2">
            <div className="flex-1 flex items-center px-4 gap-3 border-r">
              <MapPin className="text-accent h-5 w-5" />
              <input 
                type="text" 
                placeholder="Onde você quer morar?" 
                className="w-full bg-transparent border-none focus:ring-0 outline-none h-12 text-lg"
              />
            </div>
            <div className="flex-1 flex items-center px-4 gap-3">
              <Building2 className="text-accent h-5 w-5" />
              <select className="w-full bg-transparent border-none focus:ring-0 outline-none h-12 text-lg appearance-none">
                <option>Tipo de Imóvel</option>
                <option>Terreno</option>
                <option>Casa Inacabada</option>
              </select>
            </div>
            <Button className="h-14 px-8 bg-primary hover:bg-primary/90 rounded-xl text-lg font-bold gap-2">
              <Search className="h-5 w-5" /> Buscar
            </Button>
          </div>
          
          <div className="flex flex-wrap justify-center gap-4 text-sm font-medium">
            <span className="bg-white/50 backdrop-blur px-4 py-2 rounded-full border">Luanda</span>
            <span className="bg-white/50 backdrop-blur px-4 py-2 rounded-full border">Benguela</span>
            <span className="bg-white/50 backdrop-blur px-4 py-2 rounded-full border">Huambo</span>
            <span className="bg-white/50 backdrop-blur px-4 py-2 rounded-full border">Lubango</span>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 container px-4 mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Link href="/properties?type=terreno" className="group relative h-64 rounded-3xl overflow-hidden shadow-xl">
            <img src="https://picsum.photos/seed/land/800/400" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Terrenos" />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
            <div className="absolute inset-0 flex flex-col justify-end p-8 text-white">
              <LandPlot className="h-10 w-10 mb-2 text-accent" />
              <h2 className="text-3xl font-bold font-headline">Terrenos</h2>
              <p className="opacity-90">Lotes prontos para construir seu sonho.</p>
            </div>
          </Link>
          <Link href="/properties?type=casa+inacabada" className="group relative h-64 rounded-3xl overflow-hidden shadow-xl">
            <img src="https://picsum.photos/seed/unfinished/800/400" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Casas Inacabadas" />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
            <div className="absolute inset-0 flex flex-col justify-end p-8 text-white">
              <Building2 className="h-10 w-10 mb-2 text-accent" />
              <h2 className="text-3xl font-bold font-headline">Casas Inacabadas</h2>
              <p className="opacity-90">Continue a construção do seu jeito.</p>
            </div>
          </Link>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-20 bg-muted/30">
        <div className="container px-4 mx-auto">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold font-headline text-primary">Destaques da Semana</h2>
              <p className="text-muted-foreground">As melhores oportunidades com parcelamento flexível.</p>
            </div>
            <Link href="/properties" className="text-accent font-bold flex items-center gap-1 hover:underline">
              Ver todos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {MOCK_PROPERTIES.map(prop => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-white py-20 mt-auto">
        <div className="container px-4 mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2 space-y-6">
            <h2 className="text-3xl font-bold font-headline">LarAngola Imóveis</h2>
            <p className="text-primary-foreground/80 max-w-md">
              A maior plataforma especializada na aquisição de propriedades em Angola. Facilitamos a compra do seu terreno através de tecnologia e confiança.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-bold font-headline mb-4">Links Rápidos</h3>
            <ul className="space-y-2 text-primary-foreground/80">
              <li><Link href="/properties" className="hover:text-white transition-colors">Buscar Imóveis</Link></li>
              <li><Link href="/publish" className="hover:text-white transition-colors">Publicar Terreno</Link></li>
              <li><Link href="/simulador" className="hover:text-white transition-colors">Simular Parcelas</Link></li>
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