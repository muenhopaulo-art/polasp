
"use client";

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserPlus, Mail, Lock, User, Globe, Phone, Loader2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore, initiateEmailSignUp, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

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
  const [error, setError] = useState<string | null>(null);

  // Escuta erros de autenticação disparados pelo serviço non-blocking
  useEffect(() => {
    const handleAuthError = (e: any) => {
      setIsLoading(false);
      const errorCode = e.detail?.code;
      let message = "Ocorreu um erro ao criar a sua conta. Por favor, tente novamente.";
      
      if (errorCode === 'auth/email-already-in-use') {
        message = "Este endereço de email já está associado a uma conta existente.";
      } else if (errorCode === 'auth/invalid-email') {
        message = "O formato do email introduzido não é válido.";
      } else if (errorCode === 'auth/weak-password') {
        message = "A palavra-passe é muito fraca. Por favor, use pelo menos 6 caracteres.";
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
    
    initiateEmailSignUp(auth, formData.email, formData.password);
    
    // Escuta a mudança de estado para criar o perfil no Firestore após o sucesso no Auth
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
          title: "Conta criada com sucesso!",
          description: "Bem-vindo à família LarAngola Imóveis.",
        });
        router.push('/');
      }
    });

    // Timeout de segurança
    setTimeout(() => {
      if (isLoading) setIsLoading(false);
    }, 15000);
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
            <CardContent className="p-8 pt-10 space-y-6">
              {error && (
                <Alert variant="destructive" className="rounded-xl border-destructive/20 bg-destructive/5">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle className="font-bold">Aviso</AlertTitle>
                  <AlertDescription className="text-xs">
                    {error}
                  </AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="nome">Nome Completo</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="nome" 
                      placeholder="Ex: João Domingos" 
                      required 
                      className="pl-10 h-11 rounded-xl"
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
                      className="pl-10 h-11 rounded-xl"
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
                      className="pl-10 h-11 rounded-xl"
                      value={formData.numeroTelefone}
                      onChange={(e) => setFormData(prev => ({ ...prev, numeroTelefone: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email de Acesso</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="seuemail@exemplo.com" 
                      required 
                      className="pl-10 h-11 rounded-xl"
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
                      className="pl-10 h-11 rounded-xl"
                      value={formData.password}
                      onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full h-12 font-bold text-lg rounded-xl bg-accent hover:bg-accent/90 shadow-lg shadow-accent/20 transition-all active:scale-95" disabled={isLoading}>
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin" /> Criando conta...
                    </span>
                  ) : "Finalizar Registo"}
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
