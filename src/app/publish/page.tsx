
"use client";

import { useState, useMemo, useRef, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AIPropertyDescriptionGenerator } from '@/components/AIPropertyDescriptionGenerator';
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { MapPin, Building2, LandPlot, Banknote, Sparkles, CheckCircle2, MessageCircle, Home, Loader2, Camera, X, RefreshCcw, Check } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useFirestore, useUser, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';

const APP_FEE_PERCENTAGE = 10;
const MAX_IMAGE_SIZE_BYTES = 500 * 1024;

export default function PublishPage() {
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const [showCamera, setShowCamera] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    propertyType: 'terreno' as 'terreno' | 'casa inacabada' | 'casa acabada',
    location: '',
    price: '', 
    commissionStrategy: 'add_to_buyer' as 'add_to_buyer' | 'absorb_by_seller',
    allowNegotiation: true,
    size: '',
    currentCondition: '',
    paymentOptions: 'parcelado',
    minDownPaymentValue: '', 
    maxDuration: 12,
  });

  const getCameraPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setHasCameraPermission(true);
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (error) {
      setHasCameraPermission(false);
      toast({ variant: 'destructive', title: 'Acesso à Câmara Negado' });
    }
  };

  useEffect(() => {
    if (showCamera) getCameraPermission();
    else if (videoRef.current?.srcObject) (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
  }, [showCamera]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        setImagePreview(canvas.toDataURL('image/jpeg', 0.7));
        setShowCamera(false);
      }
    }
  };

  const basePrice = Number(formData.price) || 0;
  const commissionValue = (basePrice * APP_FEE_PERCENTAGE) / 100;

  const priceCalculations = useMemo(() => {
    if (formData.commissionStrategy === 'add_to_buyer') {
      return { finalPrice: basePrice + commissionValue, sellerReceives: basePrice };
    }
    return { finalPrice: basePrice, sellerReceives: basePrice - commissionValue };
  }, [basePrice, formData.commissionStrategy, commissionValue]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!imagePreview) {
      toast({ title: "Foto Obrigatória", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    
    addDocumentNonBlocking(collection(db, 'public_imoveis'), {
      title: formData.title,
      description: formData.description,
      type: formData.propertyType,
      location: formData.location,
      basePrice: basePrice,
      finalPrice: priceCalculations.finalPrice,
      commissionStrategy: formData.commissionStrategy,
      price: priceCalculations.finalPrice,
      sizeInSquareMeters: Number(formData.size),
      currentCondition: formData.currentCondition,
      isPublished: true,
      sellerId: user.uid,
      sellerName: user.displayName || 'Vendedor LarAngola',
      allowNegotiation: formData.allowNegotiation,
      paymentTerms: {
        fullPaymentOnly: formData.paymentOptions === 'vista',
        allowInstallments: formData.paymentOptions === 'parcelado',
        minDownPaymentValue: Number(formData.minDownPaymentValue) || priceCalculations.finalPrice,
        maxDurationMonths: formData.maxDuration
      },
      images: [imagePreview],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    toast({ title: "Anúncio Publicado!" });
    setTimeout(() => router.push('/properties'), 1500);
  };

  return (
    <div className="min-h-screen bg-muted/30 pb-24">
      <Navbar />
      <main className="container px-4 mx-auto pt-10">
        <div className="max-w-4xl mx-auto space-y-8">
          <h1 className="text-4xl font-bold font-headline text-primary text-center">Publicar Imóvel</h1>
          <form onSubmit={handleSubmit} className="space-y-8">
            <Card className="p-6">
              <div className="flex flex-col items-center gap-4">
                {showCamera ? (
                  <div className="w-full max-w-md space-y-4">
                    <video ref={videoRef} className="w-full rounded-xl" autoPlay muted playsInline />
                    <Button type="button" onClick={capturePhoto} className="w-full">Capturar</Button>
                  </div>
                ) : imagePreview ? (
                  <img src={imagePreview} className="w-full max-w-md rounded-xl" />
                ) : (
                  <Button type="button" onClick={() => setShowCamera(true)}>Abrir Câmara</Button>
                )}
                <canvas ref={canvasRef} className="hidden" />
              </div>
            </Card>

            <Card className="p-6 space-y-4">
              <Label>Informações</Label>
              <Input placeholder="Título" required value={formData.title} onChange={e => setFormData(p => ({...p, title: e.target.value}))} />
              <Input placeholder="Localização" required value={formData.location} onChange={e => setFormData(p => ({...p, location: e.target.value}))} />
              <div className="grid grid-cols-2 gap-4">
                <Input placeholder="Tamanho m²" type="number" required value={formData.size} onChange={e => setFormData(p => ({...p, size: e.target.value}))} />
                <Input placeholder="Preço AOA" type="number" required value={formData.price} onChange={e => setFormData(p => ({...p, price: e.target.value}))} />
              </div>
              <Textarea placeholder="Descrição" value={formData.description} onChange={e => setFormData(p => ({...p, description: e.target.value}))} />
            </Card>

            <Button type="submit" disabled={isSubmitting} className="w-full h-14 text-xl font-black">
              {isSubmitting ? <Loader2 className="animate-spin" /> : "Publicar Anúncio"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
