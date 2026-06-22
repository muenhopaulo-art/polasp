
"use client";

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserPlus, Lock, User, MapPin, Phone, Loader2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore, initiateEmailSignUp, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PROVINCIAS_ANGOLA } from '@/lib/constants';

export default function RegisterPage() {
  const router = useRouter();
  const auth = useAuth();
  const db = useFirestore();
  
  const [formData, setFormData] = useState({
    nome: '',
    password: '',
    provincia: 'Luanda',
    numeroTelefone: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleAuthError = (e: any) => {
      setIsLoading(false);
      const errorCode = e.detail?.code;
      let message = "Erro ao criar conta. Tente novamente.";
      
      if (errorCode === 'auth/email-already-in-use') {
        message = "Este número de telefone já está registado.";
      } else if (errorCode === 'auth/invalid-email') {
        message = "Formato de telefone inválido.";
      } else if (errorCode === 'auth/weak-password') {
        message = "A palavra-passe deve ter pelo menos 6 caracteres.";
      }
      
      setError(message);
      toast({
        title: "Erro no Registo",
        description: message,
        variant: "destructive",
      });
    };

    window.addEventListener('firebase-auth-error', handleAuthError);
    return () => window.removeEventListener('firebase-auth-error', handleAuthError);
  }, []);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    const normalizedPhone = formData.numeroTelefone.replace(/\s+/g, '');
    const syntheticEmail = `${normalizedPhone}@polasp.ao`;
    
    // Verifica se é o número mestre do administrador
    const isMasterAdmin = normalizedPhone === '952445472';
    
    initiateEmailSignUp(auth, syntheticEmail, formData.password);
    
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        const userProfile = {
          id: user.uid,
          nome: formData.nome,
          provincia: formData.provincia,
          numeroTelefone: normalizedPhone,
          dataRegistro: new Date().toISOString(),
          isAdmin: isMasterAdmin, // Define como admin se o número coincidir
          paymentStatus: isMasterAdmin ? 'approved' : 'none',
          hasPaidFee: isMasterAdmin ? true : false
        };
        
        setDocumentNonBlocking(doc(db, 'user_profiles', user.uid), userProfile, { merge: true });
        
        setIsLoading(false);
        unsubscribe();
        toast({
          title: isMasterAdmin ? "Acesso ADM Ativado" : "Bem-vindo!",
          description: isMasterAdmin ? "Conta de administrador configurada." : "Conta criada com sucesso.",
        });
        
        // Se for admin, envia para o painel, senão para a home
        router.push(isMasterAdmin ? '/admin' : '/');
      }
    });

    setTimeout(() => {
      if (isLoading) setIsLoading(false);
    }, 15000);
  };

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      <Navbar />
      <main className="container px-4 mx-auto pt-10">
        <div className="max-w-md mx-auto">
          <Card className="border-none shadow-2xl rounded-[2rem] overflow-hidden">
            <CardHeader className="bg-accent text-white text-center py-10">
              <div className="bg-white/20 h-16 w-16 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                <UserPlus className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-3xl font-headline font-bold">Criar Conta</CardTitle>
              <CardDescription className="text-white/90 mt-2">Comece a sua jornada na polasp hoje</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-10 space-y-5 bg-white">
              {error && (
                <Alert variant="destructive" className="rounded-2xl border-destructive/10 bg-destructive/5">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle className="font-bold">Aviso</AlertTitle>
                  <AlertDescription className="text-xs">
                    {error}
                  </AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-1">
                  <Label htmlFor="nome" className="font-bold text-muted-foreground ml-1">Nome Completo</Label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/50" />
                    <Input 
                      id="nome" 
                      placeholder="Ex: João Domingos" 
                      required 
                      className="pl-12 h-12 rounded-2xl bg-muted/20 border-none shadow-inner"
                      value={formData.nome}
                      onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="font-bold text-muted-foreground ml-1">Província</Label>
                    <Select 
                      value={formData.provincia} 
                      onValueChange={(v) => setFormData(prev => ({ ...prev, provincia: v }))}
                    >
                      <SelectTrigger className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-medium">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-none shadow-2xl max-h-60">
                        {PROVINCIAS_ANGOLA.map(prov => (
                          <SelectItem key={prov} value={prov}>{prov}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="phone" className="font-bold text-muted-foreground ml-1">Telefone</Label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/50" />
                      <Input 
                        id="phone" 
                        placeholder="923..." 
                        type="tel"
                        required 
                        className="pl-12 h-12 rounded-2xl bg-muted/20 border-none shadow-inner"
                        value={formData.numeroTelefone}
                        onChange={(e) => setFormData(prev => ({ ...prev, numeroTelefone: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="password" title="Palavra-passe" className="font-bold text-muted-foreground ml-1">Palavra-passe</Label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/50" />
                    <Input 
                      id="password" 
                      type="password" 
                      placeholder="Mín. 6 caracteres" 
                      required 
                      className="pl-12 h-12 rounded-2xl bg-muted/20 border-none shadow-inner"
                      value={formData.password}
                      onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full h-14 font-black text-lg rounded-2xl bg-accent hover:bg-accent/90 shadow-xl shadow-accent/20 transition-all active:scale-95 mt-2" disabled={isLoading}>
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin" /> Criando conta...
                    </span>
                  ) : "Finalizar Registo"}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="p-8 pt-0 text-center bg-white">
              <div className="text-sm text-muted-foreground font-medium w-full">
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
