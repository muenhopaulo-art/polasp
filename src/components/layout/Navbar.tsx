"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { PlusCircle, Search, User, ChevronLeft } from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const isHomePage = pathname === '/';

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 mx-auto">
        <div className="flex items-center gap-2">
          {!isHomePage && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => router.back()}
              className="md:hidden -ml-2 h-10 w-10 rounded-full"
            >
              <ChevronLeft className="h-6 w-6 text-primary" />
            </Button>
          )}
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-xl md:text-2xl font-bold font-headline text-primary">
              LarAngola <span className="text-accent">Imóveis</span>
            </span>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <Link href="/properties" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1">
            <Search className="h-4 w-4" /> Buscar
          </Link>
          <Link href="/publish" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1">
            <PlusCircle className="h-4 w-4" /> Vender
          </Link>
          <Link href="/profile" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1">
            <User className="h-4 w-4" /> Minha Conta
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <Button asChild variant="default" className="bg-accent hover:bg-accent/90 hidden md:flex">
            <Link href="/publish">Publicar Imóvel</Link>
          </Button>
          <Button asChild variant="ghost" size="icon" className="md:hidden">
            <Link href="/profile"><User className="h-5 w-5" /></Link>
          </Button>
        </div>
      </div>
    </nav>
  );
}
