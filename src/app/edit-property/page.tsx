
"use client";

import { useState, useEffect, useMemo, Suspense } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Save, ChevronLeft, Wallet } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFirestore, useUser, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { AIPropertyDescriptionGenerator } from '@/components/AIPropertyDescriptionGenerator';
import { Property, TransactionType, PaymentFrequency } from '@/types/property';

const APP_FEE_PERCENTAGE = 10;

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
    transactionType: 'arrendamento' as TransactionType,
    location: '',
    price: '',
    commissionStrategy: 'add_to_tenant' as any,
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
        transactionType: property.transactionType || 'arrendamento',
        location: property.location || '',
        price: property.basePrice?.toString() || property.price?.toString() || '',
        commissionStrategy: property.commissionStrategy || 'add_to_tenant',
        paymentFrequency: property.paymentTerms?.paymentFrequency || '1 mês',
        currentCondition: property.currentCondition || '',
      });
    }
  }, [property, user, router]);

  const basePrice = Number(formData.price) || 0;
  const commissionValue = (basePrice * APP_FEE_PERCENTAGE) / 100;

  const priceCalculations = useMemo(() => {
    if (formData.commissionStrategy === 'add_to_tenant') {
      return {
        finalPrice: basePrice + commissionValue,
        landlordReceives: basePrice,
      };
    } else {
      return {
        finalPrice: basePrice,
        landlordReceives: basePrice - commissionValue,
      };
    }
  }, [basePrice, formData.commissionStrategy, commissionValue]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id) return;

    setIsSubmitting(true);
    
    updateDocumentNonBlocking(doc(db, 'public_imoveis', id), {
      title: formData.title,
      description: formData.description,
      type: formData.propertyType,
      transactionType: 'arrendamento',
      location: formData.location,
      basePrice: basePrice,
      finalPrice: priceCalculations.finalPrice,
      commissionStrategy: formData.commissionStrategy,
      price: priceCalculations.finalPrice,
      currentCondition: formData.currentCondition,
      paymentTerms: {
        ...property?.paymentTerms,
        paymentFrequency: formData.paymentFrequency
      },
      updatedAt: new Date().toISOString(),
    });

    toast({ title: "Anúncio Atualizado!", description: "As alterações foram guardadas no polasp." });
    setTimeout(() => router.push(`/property-detail?id=${id}`), 1500);
  };

  if (isPropertyLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;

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

              <div className="space-y-2">
                <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Localização</Label>
                <Input required className="h-14 rounded-2xl bg-slate-50 border-none font-bold" value={formData.location} onChange={e => setFormData(p => ({...p, location: e.target.value}))} />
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
              <Label className="text-xl font-black uppercase text-primary">Renda e Pagamento</Label>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Renda Mensal (AOA)</Label>
                    <Input type="number" required className="h-14 font-black rounded-2xl bg-slate-50 border-none text-primary" value={formData.price} onChange={e => setFormData(p => ({...p, price: e.target.value}))} />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Frequência de Pagamento</Label>
                    <Select value={formData.paymentFrequency} onValueChange={(v: any) => setFormData(p => ({...p, paymentFrequency: v}))}>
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

                <div className="bg-primary/5 p-6 rounded-[2rem] border border-primary/10 grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-[9px] font-black uppercase text-slate-400">Renda na Montra</p>
                    <p className="text-xl font-black text-primary break-all">
                      {new Intl.NumberFormat('pt-AO').format(priceCalculations.finalPrice)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase text-slate-400">Vais Receber</p>
                    <p className="text-xl font-black text-emerald-600 break-all">
                      {new Intl.NumberFormat('pt-AO').format(priceCalculations.landlordReceives)}
                    </p>
                  </div>
                </div>

                <div className="bg-blue-50/50 p-4 rounded-xl flex items-start gap-3 border border-blue-100">
                  <Wallet className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-blue-800 font-medium">
                    A alteração da frequência de pagamento impacta o valor total que o inquilino deve pagar à entrada.
                  </p>
                </div>
              </div>
            </Card>

            <Button type="submit" disabled={isSubmitting} className="w-full h-16 text-xl font-black uppercase rounded-[2rem] bg-primary shadow-xl shadow-primary/20">
              {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : <><Save className="mr-2 h-5 w-5" /> Guardar Alterações</>}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default function EditPropertyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>}>
      <EditPropertyContent />
    </Suspense>
  );
}
