"use client";

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LogIn, Mail, Lock, Loader2, AlertCircle, KeyRound } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, useUser, initiateEmailSignIn, initiatePasswordReset } from '@/firebase';
import { toast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const { user } = useUser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [isResetLoading, setIsResetLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  useEffect(() => {
    const handleAuthError = (e: any) => {
      setIsLoading(false);
      setIsResetLoading(false);
      const errorCode = e.detail?.code;
      let message = "Ocorreu um erro. Por favor, tente novamente.";
      
      if (errorCode === 'auth/invalid-credential' || errorCode === 'auth/wrong-password' || errorCode === 'auth/user-not-found') {
        message = "Email ou palavra-passe incorretos. Por favor, verifique os seus dados.";
      } else if (errorCode === 'auth/too-many-requests') {
        message = "Demasiadas tentativas. Tente novamente mais tarde.";
      }
      
      setError(message);
      toast({
        title: "Erro de Acesso",
        description: message,
        variant: "destructive",
      });
    };

    const handleAuthSuccess = (e: any) => {
      setIsResetLoading(false);
      toast({
        title: "Sucesso",
        description: e.detail?.message || "Operação realizada com sucesso!",
      });
    };

    window.addEventListener('firebase-auth-error', handleAuthError);
    window.addEventListener('firebase-auth-success', handleAuthSuccess);
    return () => {
      window.removeEventListener('firebase-auth-error', handleAuthError);
      window.removeEventListener('firebase-auth-success', handleAuthSuccess);
    };
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    initiateEmailSignIn(auth, email, password);
  };

  const handleResetPassword = () => {
    if (!resetEmail) return;
    setIsResetLoading(true);
    initiatePasswordReset(auth, resetEmail);
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <Navbar />
      <main className="container px-4 mx-auto pt-12 md:pt-20">
        <div className="max-w-md mx-auto">
          <Card className="border-none shadow-2xl rounded-[2rem] overflow-hidden">
            <CardHeader className="bg-primary text-white text-center py-10">
              <div className="bg-white/20 h-16 w-16 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                <LogIn className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-3xl font-headline font-bold">Bem-vindo de volta</CardTitle>
              <CardDescription className="text-primary-foreground/90 mt-2">Aceda à sua conta LarAngola Imóveis</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-10 space-y-6 bg-white">
              {error && (
                <Alert variant="destructive" className="rounded-2xl border-destructive/10 bg-destructive/5">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle className="font-bold">Aviso</AlertTitle>
                  <AlertDescription className="text-xs">
                    {error}
                  </AlertDescription>
                </Alert>
              )}
              
              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email" className="font-bold text-muted-foreground ml-1">Email de Acesso</Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/50" />
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="exemplo@dominio.ao" 
                      required 
                      className="pl-12 h-14 rounded-2xl bg-muted/20 border-none focus-visible:ring-primary shadow-inner"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center px-1">
                    <Label htmlFor="password" title="Palavra-passe" className="font-bold text-muted-foreground">Palavra-passe</Label>
                    <Dialog>
                      <DialogTrigger asChild>
                        <button type="button" className="text-xs text-primary font-bold hover:underline">Esqueceu a senha?</button>
                      </DialogTrigger>
                      <DialogContent className="rounded-3xl max-w-[90vw] md:max-w-md">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <KeyRound className="h-5 w-5 text-primary" /> Recuperar Acesso
                          </DialogTitle>
                          <DialogDescription>
                            Introduza o seu e-mail para receber um link de redefinição de palavra-passe.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="py-4">
                          <Input 
                            placeholder="seuemail@exemplo.com" 
                            type="email" 
                            className="h-12 rounded-xl"
                            value={resetEmail}
                            onChange={(e) => setResetEmail(e.target.value)}
                          />
                        </div>
                        <DialogFooter>
                          <Button onClick={handleResetPassword} disabled={isResetLoading} className="w-full rounded-xl h-12">
                            {isResetLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enviar Link de Recuperação"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/50" />
                    <Input 
                      id="password" 
                      type="password" 
                      placeholder="••••••••" 
                      required 
                      className="pl-12 h-14 rounded-2xl bg-muted/20 border-none focus-visible:ring-primary shadow-inner"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full h-14 font-black text-lg rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95" disabled={isLoading}>
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin" /> Verificando...
                    </span>
                  ) : "Entrar na Conta"}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="p-8 pt-0 text-center bg-white flex flex-col gap-4">
              <div className="text-sm text-muted-foreground font-medium">
                Ainda não tem uma conta?{" "}
                <Link href="/register" className="text-primary font-bold hover:underline">
                  Registe-se agora
                </Link>
              </div>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  );
}
