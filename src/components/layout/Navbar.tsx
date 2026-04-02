
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { PlusCircle, Search, User, LogIn, ShieldCheck } from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

export function Navbar() {
  const pathname = usePathname();
  const { user } = useUser();
  const db = useFirestore();

  const profileRef = useMemoFirebase(() => user ? doc(db, 'user_profiles', user.uid) : null, [db, user]);
  const { data: profile } = useDoc(profileRef);

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 mx-auto">
        <div className="flex items-center gap-2">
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
          {profile?.isAdmin && (
            <Link href="/admin" className="text-sm font-black text-red-500 hover:text-red-600 transition-colors flex items-center gap-1 bg-red-50 px-3 py-1 rounded-full border border-red-100 animate-pulse">
              <ShieldCheck className="h-4 w-4" /> PAINEL ADM
            </Link>
          )}
          {user ? (
            <Link href="/profile" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1">
              <User className="h-4 w-4" /> Minha Conta
            </Link>
          ) : (
            <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1">
              <LogIn className="h-4 w-4" /> Entrar
            </Link>
          )}
        </div>

        <div className="flex items-center gap-4">
          <Button asChild variant="default" className="bg-accent hover:bg-accent/90 hidden md:flex">
            <Link href="/publish">Publicar Imóvel</Link>
          </Button>
          {!user && (
            <Button asChild variant="ghost" size="icon" className="md:hidden">
              <Link href="/login"><LogIn className="h-5 w-5" /></Link>
            </Button>
          )}
          {user && (
            <div className="flex items-center gap-2 md:hidden">
              {profile?.isAdmin && (
                <Button asChild variant="destructive" size="icon" className="rounded-full h-8 w-8">
                  <Link href="/admin"><ShieldCheck className="h-4 w-4" /></Link>
                </Button>
              )}
              <Button asChild variant="ghost" size="icon">
                <Link href="/profile"><User className="h-5 w-5" /></Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
