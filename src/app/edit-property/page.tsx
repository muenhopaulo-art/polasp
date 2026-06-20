
"use client";

import { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Loader2, Camera, Image as ImageIcon, CheckCircle2, Save, ChevronLeft, MessageSquare, Landmark, Key } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFirestore, useUser, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { AIPropertyDescriptionGenerator } from '@/components/AIPropertyDescriptionGenerator';
import { Property, TransactionType } from '@/types/property';

const APP_FEE_PERCENTAGE = 10;

function EditPropertyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const db = useFirestore();
  const { user } = useUser();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const propertyRef = useMemoFirebase(() => id ? doc(db, 'public_imoveis', id) : null, [db, id]);
  const { data: property, isLoading: isPropertyLoading } = useDoc<Property>(propertyRef);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    propertyType: 'terreno' as 'terreno' | 'casa inacabada' | 'casa acabada',
    transactionType: 'venda' as TransactionType,
    location: '',
    price: '',
    commissionStrategy: 'add_to_buyer' as 'add_to_buyer' | 'absorb_by_seller',
    allowNegotiation: true,
    size: '',
    currentCondition: '',
    paymentOptions: 'parcelado' as 'vista' | 'parcelado',
    minDownPaymentValue: '', 
    maxDuration: 12,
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
        transactionType: property.transactionType || 'venda',
        location: property.location || '',
        price: property.basePrice?.toString() || property.price?.toString() || '',
        commissionStrategy: property.commissionStrategy || 'add_to_buyer',
        allowNegotiation: property.allowNegotiation ?? true,
        size: property.sizeInSquareMeters?.toString() || '',
        currentCondition: property.currentCondition || '',
        paymentOptions: property.paymentTerms?.allowInstallments ? 'parcelado' : 'vista',
        minDownPaymentValue: property.paymentTerms?.minDownPaymentValue?.toString() || '',
        maxDuration: property.paymentTerms?.maxDurationMonths || 12,
      });
      if (property.images && property.images.length > 0) {
        setImagePreview(property.images[0]);
      }
    }
  }, [property, user, router]);

  const basePrice = Number(formData.price) || 0;
  const commissionValue = (basePrice * APP_FEE_PERCENTAGE) / 100;

  const priceCalculations = useMemo(() => {
    if (formData.commissionStrategy === 'add_to_buyer') {
      return {
        finalPrice: basePrice + commissionValue,
        sellerReceives: basePrice,
        commissionPaidBy: 'Comprador'
      };
    } else {
      return {
        finalPrice: basePrice,
        sellerReceives: basePrice - commissionValue,
        commissionPaidBy: 'Vendedor'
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
      transactionType: formData.transactionType,
      location: formData.location,
      basePrice: basePrice,
      finalPrice: priceCalculations.finalPrice,
      commissionStrategy: formData.commissionStrategy,
      price: priceCalculations.finalPrice,
      sizeInSquareMeters: Number(formData.size),
      currentCondition: formData.currentCondition,
      allowNegotiation: formData.allowNegotiation,
      paymentTerms: {
        fullPaymentOnly: formData.paymentOptions === 'vista' || formData.transactionType === 'arrendamento',
        allowInstallments: formData.paymentOptions === 'parcelado' && formData.transactionType === 'venda',
        minDownPaymentValue: Number(formData.minDownPaymentValue) || priceCalculations.finalPrice,
        maxDurationMonths: formData.maxDuration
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
              <div className="space-y-4">
                <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Tipo de Negócio</Label>
                <RadioGroup 
                  value={formData.transactionType} 
                  onValueChange={(v: TransactionType) => setFormData(p => ({...p, transactionType: v}))}
                  className="grid grid-cols-2 gap-4"
                >
                  <Label htmlFor="t1" className="flex flex-col items-center gap-3 p-5 rounded-2xl border-2 cursor-pointer transition-all [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/5">
                    <RadioGroupItem value="venda" id="t1" className="sr-only" />
                    <Landmark className="h-6 w-6 text-primary" />
                    <span className="font-black text-xs uppercase">Venda</span>
                  </Label>
                  <Label htmlFor="t2" className="flex flex-col items-center gap-3 p-5 rounded-2xl border-2 cursor-pointer transition-all [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/5">
                    <RadioGroupItem value="arrendamento" id="t2" className="sr-only" />
                    <Key className="h-6 w-6 text-primary" />
                    <span className="font-black text-xs uppercase">Arrendamento</span>
                  </Label>
                </RadioGroup>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Tipo de Imóvel</Label>
                  <Select value={formData.propertyType} onValueChange={(v: any) => setFormData(p => ({...p, propertyType: v}))}>
                    <SelectTrigger className="h-14 rounded-2xl bg-slate-50 border-none font-bold">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="terreno">Terreno</SelectItem>
                      <SelectItem value="casa inacabada">Casa Inacabada</SelectItem>
                      <SelectItem value="casa acabada">Casa Acabada</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Título</Label>
                  <Input required className="h-14 rounded-2xl bg-slate-50 border-none font-bold" value={formData.title} onChange={e => setFormData(p => ({...p, title: e.target.value}))} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center mb-1">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">Descrição</Label>
                  <AIPropertyDescriptionGenerator 
                    formData={{
                      propertyType: formData.propertyType,
                      transactionType: formData.transactionType,
                      location: formData.location,
                      sizeInSquareMeters: Number(formData.size),
                      currentCondition: formData.currentCondition,
                      paymentOptions: formData.transactionType === 'venda' ? formData.paymentOptions : 'mensal',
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
              <Label className="text-xl font-black uppercase text-primary">
                {formData.transactionType === 'venda' ? 'Financeiro' : 'Renda Mensal'}
              </Label>
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400">
                    {formData.transactionType === 'venda' ? 'Valor Base (AOA)' : 'Renda (AOA)'}
                  </Label>
                  <Input type="number" required className="h-16 text-2xl font-black rounded-2xl bg-slate-50 border-none text-primary" value={formData.price} onChange={e => setFormData(p => ({...p, price: e.target.value}))} />
                </div>

                {formData.transactionType === 'venda' && (
                  <>
                    <div className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                      <div className="flex items-center gap-3">
                        <MessageSquare className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-black text-xs uppercase">Permitir Negociação</p>
                        </div>
                      </div>
                      <Switch checked={formData.allowNegotiation} onCheckedChange={(c) => setFormData(p => ({...p, allowNegotiation: c}))} />
                    </div>

                    <RadioGroup value={formData.commissionStrategy} onValueChange={(v: any) => setFormData(p => ({...p, commissionStrategy: v}))} className="grid grid-cols-2 gap-4">
                      <Label htmlFor="s1" className="flex flex-col gap-1 p-4 rounded-2xl border-2 cursor-pointer [&:has([data-state=checked])]:border-primary">
                        <RadioGroupItem value="add_to_buyer" id="s1" className="sr-only" />
                        <span className="font-black text-[10px] uppercase">Somar Taxa</span>
                      </Label>
                      <Label htmlFor="s2" className="flex flex-col gap-1 p-4 rounded-2xl border-2 cursor-pointer [&:has([data-state=checked])]:border-primary">
                        <RadioGroupItem value="absorb_by_seller" id="s2" className="sr-only" />
                        <span className="font-black text-[10px] uppercase">Absorver Taxa</span>
                      </Label>
                    </RadioGroup>
                  </>
                )}

                <div className="bg-primary/5 p-6 rounded-[2rem] border border-primary/10 grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-[9px] font-black uppercase text-slate-400">Montra polasp</p>
                    <p className="text-xl font-black text-primary break-all">
                      {new Intl.NumberFormat('pt-AO').format(priceCalculations.finalPrice)}
                      {formData.transactionType === 'arrendamento' && '/mês'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase text-slate-400">Vais Receber</p>
                    <p className="text-xl font-black text-emerald-600 break-all">
                      {new Intl.NumberFormat('pt-AO').format(priceCalculations.sellerReceives)}
                      {formData.transactionType === 'arrendamento' && '/mês'}
                    </p>
                  </div>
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
