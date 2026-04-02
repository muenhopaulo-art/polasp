
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { PlusCircle, Search, User, LogIn, ShieldCheck, Bell } from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { doc, collection, query, where, or } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';

export function Navbar() {
  const pathname = usePathname();
  const { user } = useUser();
  const db = useFirestore();

  const profileRef = useMemoFirebase(() => user ? doc(db, 'user_profiles', user.uid) : null, [db, user]);
  const { data: profile } = useDoc(profileRef);

  // Buscar notificações (propostas novas)
  const inquiriesQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(db, 'inqueritos'),
      or(
        where('compradorId', '==', user.uid),
        where('vendedorId', '==', user.uid)
      )
    );
  }, [db, user]);

  const { data: inquiries } = useCollection(inquiriesQuery);
  const unreadCount = inquiries?.filter(i => i.status === 'Novo' && (user?.uid === i.vendedorId)).length || 0;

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

        {/* Menu Desktop */}
        <div className="hidden md:flex items-center gap-6">
          <Link href="/properties" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1">
            <Search className="h-4 w-4" /> Buscar
          </Link>
          <Link href="/publish" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1">
            <PlusCircle className="h-4 w-4" /> Vender
          </Link>
          {profile?.isAdmin && (
            <Link href="/admin" className="text-sm font-black text-red-500 hover:text-red-600 transition-colors flex items-center gap-1 bg-red-50 px-3 py-1 rounded-full border border-red-100">
              <ShieldCheck className="h-4 w-4" /> ADM
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <Button asChild variant="default" className="bg-accent hover:bg-accent/90 hidden md:flex rounded-xl font-bold">
            <Link href="/publish">Publicar Imóvel</Link>
          </Button>

          {/* Ícone de Notificações / Sino (Substitui o Login/User no mobile) */}
          <div className="relative">
            <Button asChild variant="ghost" size="icon" className="rounded-full hover:bg-muted transition-colors">
              <Link href={user ? "/inquiries" : "/login"}>
                <Bell className="h-6 w-6 text-foreground" />
              </Link>
            </Button>
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 h-3 w-3 bg-red-600 rounded-full border-2 border-background animate-pulse" />
            )}
          </div>

          {/* Atalho Admin Rápido Mobile */}
          {profile?.isAdmin && (
            <Button asChild variant="destructive" size="icon" className="md:hidden rounded-full h-8 w-8">
              <Link href="/admin"><ShieldCheck className="h-4 w-4" /></Link>
            </Button>
          )}
          
          {/* Perfil no Desktop apenas para não poluir o mobile */}
          {user && (
            <Button asChild variant="ghost" size="icon" className="hidden md:flex rounded-full">
              <Link href="/profile"><User className="h-5 w-5" /></Link>
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
