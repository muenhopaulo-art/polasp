
"use client";

import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Settings, LogOut, FileText, Heart, Bell, ChevronRight, History } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const userProposals = [
    { id: '1', property: 'Terreno em Talatona', status: 'Em Análise', date: '25/05/2024', value: '15.000.000 AOA' },
    { id: '2', property: 'Casa no Camama', status: 'Aprovada', date: '12/05/2024', value: '8.500.000 AOA' },
  ];

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      <Navbar />
      
      <main className="container px-4 mx-auto pt-8">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4 bg-card p-6 rounded-3xl shadow-sm border">
            <Avatar className="h-20 w-20 border-4 border-primary/10">
              <AvatarImage src="https://picsum.photos/seed/user1/200" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1 className="text-2xl font-bold font-headline">João Domingos</h1>
              <p className="text-muted-foreground text-sm">Cliente desde Maio 2024</p>
              <div className="flex gap-2 mt-2">
                <Badge variant="secondary" className="bg-primary/10 text-primary border-none">Verificado</Badge>
                <Badge variant="secondary" className="bg-accent/10 text-accent border-none">Premium</Badge>
              </div>
            </div>
            <Button variant="ghost" size="icon" className="rounded-full"><Settings className="h-5 w-5" /></Button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="rounded-2xl border-none shadow-sm">
              <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-1">
                <History className="h-6 w-6 text-primary mb-1" />
                <span className="text-2xl font-bold">2</span>
                <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Propostas</span>
              </CardContent>
            </Card>
            <Card className="rounded-2xl border-none shadow-sm">
              <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-1">
                <Heart className="h-6 w-6 text-accent mb-1" />
                <span className="text-2xl font-bold">14</span>
                <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Favoritos</span>
              </CardContent>
            </Card>
          </div>

          {/* Proposals List */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold font-headline flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Minhas Propostas
            </h2>
            <div className="space-y-3">
              {userProposals.map((prop) => (
                <div key={prop.id} className="bg-card p-4 rounded-2xl border shadow-sm flex items-center justify-between group cursor-pointer hover:border-primary/50 transition-colors">
                  <div className="space-y-1">
                    <h3 className="font-bold">{prop.property}</h3>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{prop.date}</span>
                      <span>•</span>
                      <span className="font-bold text-primary">{prop.value}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={prop.status === 'Aprovada' ? 'bg-green-500' : 'bg-orange-500'}>
                      {prop.status}
                    </Badge>
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Menu Items */}
          <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
            <button className="w-full flex items-center justify-between p-4 hover:bg-muted/50 border-b transition-colors text-left">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center"><Bell className="h-4 w-4 text-blue-600" /></div>
                <span className="font-medium">Notificações</span>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
            <button className="w-full flex items-center justify-between p-4 hover:bg-muted/50 border-b transition-colors text-left">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-pink-100 flex items-center justify-center"><Heart className="h-4 w-4 text-pink-600" /></div>
                <span className="font-medium">Lista de Desejos</span>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
            <button className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors text-left text-destructive">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-destructive/10 flex items-center justify-center"><LogOut className="h-4 w-4" /></div>
                <span className="font-medium">Sair da Conta</span>
              </div>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
