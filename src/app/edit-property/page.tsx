
"use client";

import { useState, useEffect, Suspense } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Save, ChevronLeft, Wallet } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFirestore, useUser, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { AIPropertyDescriptionGenerator } from '@/components/AIPropertyDescriptionGenerator';
import { Property, TransactionType, PaymentFrequency } from '@/types/property';
import { PROVINCIAS_ANGOLA } from '@/lib/constants';

function EditPropertyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const db = useFirestore();
  const { user } = useUser();
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const propertyRef = useMemoFirebase(() => id ? doc(db, 'public_imoveis', id) : null, [db, id]);
  const { data: property, isLoading: isPropertyLoading } = useDoc<Property>(propertyRef);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    propertyType: 'casa' as any,
    province: 'Luanda',
    location: '',
    price: '',
    paymentFrequency: '1 mês' as PaymentFrequency,
    currentCondition: '',
  });

  useEffect(() => {
    if (property) {
      if (user && property.sellerId !== user.uid) {
        router.push('/');
        return;
      }

      setFormData({
        title: property.title || '',
        description: property.description || '',
        propertyType: property.type as any,
        province: property.province || 'Luanda',
        location: property.location || '',
        price: property.price?.toString() || '',
        paymentFrequency: property.paymentTerms?.paymentFrequency || '1 mês',
        currentCondition: property.currentCondition || '',
      });
    }
  }, [property, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id) return;

    setIsSubmitting(true);
    const numericPrice = Number(formData.price) || 0;
    
    updateDocumentNonBlocking(doc(db, 'public_imoveis', id), {
      title: formData.title,
      description: formData.description,
      type: formData.propertyType,
      province: formData.province,
      location: formData.location,
      basePrice: numericPrice,
      finalPrice: numericPrice,
      price: numericPrice,
      currentCondition: formData.currentCondition,
      paymentTerms: {
        ...property?.paymentTerms,
        paymentFrequency: formData.paymentFrequency
      },
      updatedAt: new Date().toISOString(),
    });

    toast({ title: "Anúncio Atualizado!", description: "As alterações foram guardadas." });
    setTimeout(() => router.push(`/property-detail?id=${id}`), 1500);
  };

  if (isPropertyLoading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <div className="text-center">
        <p className="text-sm font-black uppercase tracking-widest text-primary">polasp</p>
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">a carregar...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <Navbar />
      <main className="container px-4 mx-auto pt-8">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => router.back()}><ChevronLeft className="h-6 w-6" /></Button>
            <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tighter text-primary">Editar no polasp</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <Card className="rounded-[2rem] border-none shadow-xl bg-white p-6 md:p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Tipo de Imóvel</Label>
                  <Select value={formData.propertyType} onValueChange={(v: any) => setFormData(p => ({...p, propertyType: v}))}>
                    <SelectTrigger className="h-14 rounded-2xl bg-slate-50 border-none font-bold">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="casa">Casa / Vivenda</SelectItem>
                      <SelectItem value="apartamento">Apartamento</SelectItem>
                      <SelectItem value="quarto">Quarto</SelectItem>
                      <SelectItem value="escritorio">Escritório</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Título</Label>
                  <Input required className="h-14 rounded-2xl bg-slate-50 border-none font-bold" value={formData.title} onChange={e => setFormData(p => ({...p, title: e.target.value}))} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Província</Label>
                  <Select value={formData.province} onValueChange={(v) => setFormData(p => ({...p, province: v}))}>
                    <SelectTrigger className="h-14 rounded-2xl bg-slate-50 border-none font-bold">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {PROVINCIAS_ANGOLA.map(prov => (
                        <SelectItem key={prov} value={prov}>{prov}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Bairro / Zona</Label>
                  <Input required className="h-14 rounded-2xl bg-slate-50 border-none font-bold" value={formData.location} onChange={e => setFormData(p => ({...p, location: e.target.value}))} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center mb-1">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Descrição</Label>
                  <AIPropertyDescriptionGenerator 
                    formData={{
                      propertyType: 'casa acabada',
                      location: formData.location,
                      sizeInSquareMeters: 0,
                      currentCondition: formData.currentCondition,
                      paymentOptions: formData.paymentFrequency,
                      amenities: [],
                      uniqueSellingPoints: []
                    }}
                    onGenerated={(desc) => setFormData(p => ({...p, description: desc}))}
                  />
                </div>
                <Textarea className="min-h-[150px] rounded-2xl bg-slate-50 border-none font-bold" value={formData.description} onChange={e => setFormData(p => ({...p, description: e.target.value}))} />
              </div>
            </Card>

            <Card className="rounded-[2rem] border-none shadow-xl bg-white p-6 md:p-8 space-y-6">
              <Label className="text-xl font-black uppercase text-primary">Preços e Pagamento</Label>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Renda Mensal (AOA)</Label>
                    <Input type="number" required className="h-14 font-black rounded-2xl bg-slate-50 border-none text-primary" value={formData.price} onChange={e => setFormData(p => ({...p, price: e.target.value}))} />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Modo de Pagamento</Label>
                    <Select 
                      value={formData.paymentFrequency} 
                      onValueChange={(v: PaymentFrequency) => setFormData(p => ({...p, paymentFrequency: v}))}
                    >
                      <SelectTrigger className="h-14 rounded-2xl bg-slate-50 border-none font-bold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1 mês">Mensal (1 Mês)</SelectItem>
                        <SelectItem value="3 meses">Trimestral (3 Meses)</SelectItem>
                        <SelectItem value="6 meses">Semestral (6 Meses)</SelectItem>
                        <SelectItem value="1 ano">Anual (1 Ano)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </Card>

            <Button type="submit" disabled={isSubmitting} className="w-full h-16 text-sm sm:text-lg md:text-xl font-black uppercase rounded-full bg-primary shadow-xl shadow-primary/20 flex items-center justify-center gap-2 px-4">
              {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : <><Save className="shrink-0 h-6 w-6" /> <span className="truncate">Guardar Alterações</span></>}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default function EditPropertyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <div className="text-center">
          <p className="text-sm font-black uppercase tracking-widest text-primary">polasp</p>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">a carregar...</p>
        </div>
      </div>
    }>
      <EditPropertyContent />
    </Suspense>
  );
}
