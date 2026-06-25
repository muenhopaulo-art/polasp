
"use client";

import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Settings, LogOut, FileText, Heart, Bell, ChevronRight, History, Phone, Loader2, User, Globe, ShieldCheck, MapPin } from 'lucide-react';
import Link from 'next/link';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase, useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { doc, collection, query, where, or } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();

  const userProfileRef = useMemoFirebase(() => {
    return user ? doc(db, 'user_profiles', user.uid) : null;
  }, [db, user]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userProfileRef);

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

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-muted/30">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <div className="text-center">
          <p className="text-sm font-black uppercase tracking-widest text-primary">polasp</p>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">a carregar...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-muted/30">
        <Navbar />
        <main className="container px-4 mx-auto pt-20 text-center space-y-6">
          <div className="max-w-md mx-auto bg-card p-10 rounded-3xl shadow-xl border">
            <Avatar className="h-24 w-24 mx-auto mb-6">
              <AvatarFallback className="bg-muted text-muted-foreground"><User className="h-12 w-12" /></AvatarFallback>
            </Avatar>
            <h1 className="text-2xl font-bold font-headline mb-2">Acesse sua conta</h1>
            <p className="text-muted-foreground mb-8 text-sm">Entre ou registe-se para ver as suas propostas e favoritos.</p>
            <div className="grid gap-3">
              <Button asChild className="h-12 font-bold rounded-xl"><Link href="/login">Entrar</Link></Button>
              <Button asChild variant="outline" className="h-12 font-bold rounded-xl"><Link href="/register">Registar</Link></Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const handleSignOut = () => {
    signOut(auth).then(() => router.push('/'));
  };

  const favoriteCount = profile?.favoriteIds?.length || 0;
  const inquiryCount = inquiries?.length || 0;

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      <Navbar />
      
      <main className="container px-4 mx-auto pt-8">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row items-center gap-6 bg-card p-8 rounded-3xl shadow-sm border text-center md:text-left relative overflow-hidden">
            {profile?.isAdmin && (
              <div className="absolute top-0 right-0 bg-red-600 text-white text-[8px] font-black px-4 py-1 rotate-45 translate-x-4 -translate-y-2 uppercase tracking-widest shadow-lg">
                Administrador
              </div>
            )}
            <Avatar className="h-24 w-24 border-4 border-primary/10">
              <AvatarImage src={`https://picsum.photos/seed/${user.uid}/200`} />
              <AvatarFallback>{profile?.nome?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <h1 className="text-3xl font-bold font-headline">{profile?.nome || 'Utilizador'}</h1>
                {profile?.isAdmin && <ShieldCheck className="h-5 w-5 text-red-500" />}
              </div>
              <div className="flex flex-wrap justify-center md:justify-start gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {profile?.provincia || 'Luanda'}</span>
                <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {profile?.numeroTelefone || 'N/A'}</span>
              </div>
              <div className="flex gap-2 mt-3 justify-center md:justify-start">
                <Badge variant="secondary" className="bg-primary/10 text-primary border-none">Perfil Verificado</Badge>
                {profile?.isAdmin && <Badge variant="secondary" className="bg-red-50 text-red-600 border-red-100">ADM Plataforma</Badge>}
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4">
            <Link href="/inquiries" className="block">
              <Card className="rounded-2xl border-none shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-1">
                  <History className="h-6 w-6 text-primary mb-1" />
                  <span className="text-2xl font-bold">{inquiryCount}</span>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Propostas</span>
                </CardContent>
              </Card>
            </Link>
            <Link href="/favorites" className="block">
              <Card className="rounded-2xl border-none shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-1">
                  <Heart className="h-6 w-6 text-accent mb-1" />
                  <span className="text-2xl font-bold">{favoriteCount}</span>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Favoritos</span>
                </CardContent>
              </Card>
            </Link>
          </div>

          {/* Menu Items */}
          <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
            {profile?.isAdmin && (
              <Link href="/admin" className="w-full flex items-center justify-between p-5 bg-red-50/50 hover:bg-red-50 border-b transition-colors text-left group">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-red-100 flex items-center justify-center group-hover:scale-110 transition-transform"><ShieldCheck className="h-5 w-5 text-red-600" /></div>
                  <div className="space-y-0.5">
                    <span className="font-bold block text-red-700">Painel de Mediação ADM</span>
                    <span className="text-xs text-red-600/70">Aceder a contactos privados e validar documentos</span>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-red-400" />
              </Link>
            )}
            <button className="w-full flex items-center justify-between p-5 hover:bg-muted/50 border-b transition-colors text-left">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center"><Bell className="h-5 w-5 text-blue-600" /></div>
                <div className="space-y-0.5">
                  <span className="font-bold block">Notificações</span>
                  <span className="text-xs text-muted-foreground">Gerir alertas e mensagens</span>
                </div>
              </div>
              <Badge className="bg-blue-600">{inquiryCount > 0 ? 'Novas' : '0'}</Badge>
            </button>
            <Link href="/favorites" className="w-full flex items-center justify-between p-5 hover:bg-muted/50 border-b transition-colors text-left">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-pink-100 flex items-center justify-center"><Heart className="h-5 w-5 text-pink-600" /></div>
                <div className="space-y-0.5">
                  <span className="font-bold block">Lista de Desejos</span>
                  <span className="text-xs text-muted-foreground">Imóveis guardados</span>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
            <Link href="/my-properties" className="w-full flex items-center justify-between p-5 hover:bg-muted/50 border-b transition-colors text-left group">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-orange-100 flex items-center justify-center group-hover:scale-110 transition-transform"><FileText className="h-5 w-5 text-orange-600" /></div>
                <div className="space-y-0.5">
                  <span className="font-bold block">Meus Anúncios</span>
                  <span className="text-xs text-muted-foreground">Gerir os seus imóveis publicados</span>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
            <button onClick={handleSignOut} className="w-full flex items-center justify-between p-5 hover:bg-destructive/5 transition-colors text-left text-destructive">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-destructive/10 flex items-center justify-center"><LogOut className="h-5 w-5" /></div>
                <span className="font-bold">Terminar Sessão</span>
              </div>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
