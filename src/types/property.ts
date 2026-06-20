
export type PropertyType = 'terreno' | 'casa inacabada' | 'casa acabada';
export type TransactionType = 'venda' | 'arrendamento';
export type PropertyStatus = 'disponivel' | 'negociacao' | 'vendido';

export interface PaymentTerms {
  fullPaymentOnly: boolean;
  allowInstallments: boolean;
  minDownPaymentValue: number;
  maxDurationMonths: number;
}

export type CommissionStrategy = 'add_to_buyer' | 'absorb_by_seller';

export interface Property {
  id: string;
  title: string;
  description: string;
  type: PropertyType;
  transactionType: TransactionType;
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
}
