
export type PropertyType = 'casa' | 'apartamento' | 'quarto' | 'escritorio';
export type TransactionType = 'arrendamento';
export type PropertyStatus = 'disponivel' | 'negociacao' | 'arrendado';
export type PaymentFrequency = '1 mês' | '3 meses' | '6 meses' | '1 ano';

export interface PaymentTerms {
  fullPaymentOnly: boolean;
  allowInstallments: boolean;
  minDownPaymentValue: number;
  maxDurationMonths: number;
  paymentFrequency: PaymentFrequency;
}

export type CommissionStrategy = 'add_to_tenant' | 'absorb_by_landlord';

export interface Property {
  id: string;
  title: string;
  description: string;
  type: PropertyType;
  transactionType: TransactionType;
  province: string;
  location: string;
  basePrice: number;
  finalPrice: number;
  commissionStrategy: CommissionStrategy;
  price: number;
  sizeInSquareMeters: number;
  images: string[];
  amenities: string[];
  currentCondition: string;
  paymentTerms: PaymentTerms;
  allowNegotiation: boolean;
  sellerId: string;
  sellerName: string;
  createdAt: string;
  isPublished: boolean;
  status: PropertyStatus;
  viewCount?: number;
}
