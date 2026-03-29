
"use client";

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LogIn, Mail, Lock, Loader2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, useUser, initiateEmailSignIn } from '@/firebase';
import { toast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const { user } = useUser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If already logged in, redirect
  useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  // Listen for auth errors emitted from the non-blocking service
  useEffect(() => {
    const handleAuthError = (e: any) => {
      setIsLoading(false);
      const errorCode = e.detail?.code;
      let message = "Ocorreu um erro ao entrar. Tente novamente.";
      
      if (errorCode === 'auth/invalid-credential' || errorCode === 'auth/wrong-password' || errorCode === 'auth/user-not-found') {
        message = "Email ou palavra-passe incorretos.";
      } else if (errorCode === 'auth/invalid-email') {
        message = "O formato do email é inválido.";
      }
      
      setError(message);
      toast({
        title: "Erro de Acesso",
        description: message,
        variant: "destructive",
      });
    };

    window.addEventListener('firebase-auth-error', handleAuthError);
    return () => window.removeEventListener('firebase-auth-error', handleAuthError);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    initiateEmailSignIn(auth, email, password);
    
    // Safety timeout to stop loading if no event is received
    setTimeout(() => {
      if (isLoading) setIsLoading(false);
    }, 8000);
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <Navbar />
      <main className="container px-4 mx-auto pt-20">
        <div className="max-w-md mx-auto">
          <Card className="border-none shadow-xl rounded-3xl overflow-hidden">
            <CardHeader className="bg-primary text-white text-center py-8">
              <LogIn className="h-12 w-12 mx-auto mb-4 opacity-80" />
              <CardTitle className="text-3xl font-headline font-bold">Bem-vindo de volta</CardTitle>
              <CardDescription className="text-primary-foreground/80">Aceda à sua conta LarAngola</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-10 space-y-6">
              {error && (
                <Alert variant="destructive" className="rounded-xl border-destructive/20 bg-destructive/5">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Erro</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="seuemail@exemplo.com" 
                      required 
                      className="pl-10 h-12"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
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
                      placeholder="••••••••" 
                      required 
                      className="pl-10 h-12"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full h-12 font-bold text-lg rounded-xl" disabled={isLoading}>
                  {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Entrar"}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="p-8 pt-0 text-center flex flex-col gap-4">
              <div className="text-sm text-muted-foreground">
                Não tem uma conta?{" "}
                <Link href="/register" className="text-primary font-bold hover:underline">
                  Registe-se aqui
                </Link>
              </div>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  );
}
