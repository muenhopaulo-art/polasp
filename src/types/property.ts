export type PropertyType = 'terreno' | 'casa inacabada';

export interface PaymentTerms {
  fullPaymentOnly: boolean;
  allowInstallments: boolean;
  minDownPaymentPercentage: number;
  maxDurationMonths: number; // Alterado para aceitar qualquer número de meses (ex: 3 a 60)
}

export interface Property {
  id: string;
  title: string;
  description: string;
  type: PropertyType;
  location: string;
  price: number;
  sizeInSquareMeters: number;
  images: string[];
  amenities: string[];
  currentCondition: string;
  paymentTerms: PaymentTerms;
  sellerId: string;
  sellerName: string;
  sellerPhone: string;
  createdAt: string;
}
