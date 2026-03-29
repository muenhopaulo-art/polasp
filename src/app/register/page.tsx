
"use client";

import { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserPlus, Mail, Lock, User, Globe, Phone, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore, initiateEmailSignUp, setDocumentNonBlocking } from '@/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';

export default function RegisterPage() {
  const router = useRouter();
  const auth = useAuth();
  const db = useFirestore();
  
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    password: '',
    pais: 'Angola',
    numeroTelefone: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    initiateEmailSignUp(auth, formData.email, formData.password);
    
    // Listen for auth change and then create profile
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        const userProfile = {
          id: user.uid,
          nome: formData.nome,
          pais: formData.pais,
          numeroTelefone: formData.numeroTelefone,
          dataRegistro: new Date().toISOString()
        };
        
        setDocumentNonBlocking(doc(db, 'user_profiles', user.uid), userProfile, { merge: true });
        
        setIsLoading(false);
        unsubscribe();
        toast({
          title: "Conta criada!",
          description: "Bem-vindo ao LarAngola Imóveis.",
        });
        router.push('/');
      }
    });

    setTimeout(() => {
      if (isLoading) setIsLoading(false);
    }, 10000);
  };

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      <Navbar />
      <main className="container px-4 mx-auto pt-10">
        <div className="max-w-md mx-auto">
          <Card className="border-none shadow-xl rounded-3xl overflow-hidden">
            <CardHeader className="bg-accent text-white text-center py-8">
              <UserPlus className="h-12 w-12 mx-auto mb-4 opacity-80" />
              <CardTitle className="text-3xl font-headline font-bold">Criar Conta</CardTitle>
              <CardDescription className="text-white/80">Comece a sua jornada imobiliária hoje</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-10">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="nome">Nome Completo</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="nome" 
                      placeholder="Ex: João Domingos" 
                      required 
                      className="pl-10 h-11"
                      value={formData.nome}
                      onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pais">País</Label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="pais" 
                      placeholder="Ex: Angola" 
                      required 
                      className="pl-10 h-11"
                      value={formData.pais}
                      onChange={(e) => setFormData(prev => ({ ...prev, pais: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Número de Telefone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="phone" 
                      placeholder="Ex: +244 923 000 000" 
                      required 
                      className="pl-10 h-11"
                      value={formData.numeroTelefone}
                      onChange={(e) => setFormData(prev => ({ ...prev, numeroTelefone: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="seuemail@exemplo.com" 
                      required 
                      className="pl-10 h-11"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Palavra-passe</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="password" 
                      type="password" 
                      placeholder="Mínimo 6 caracteres" 
                      required 
                      className="pl-10 h-11"
                      value={formData.password}
                      onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full h-12 font-bold text-lg rounded-xl bg-accent hover:bg-accent/90" disabled={isLoading}>
                  {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Registar"}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="p-8 pt-0 text-center">
              <div className="text-sm text-muted-foreground w-full">
                Já tem uma conta?{" "}
                <Link href="/login" className="text-accent font-bold hover:underline">
                  Entrar agora
                </Link>
              </div>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  );
}
