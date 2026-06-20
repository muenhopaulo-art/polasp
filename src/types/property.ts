
export type PropertyType = 'casa' | 'apartamento' | 'quarto' | 'escritorio';
export type TransactionType = 'arrendamento';
export type PropertyStatus = 'disponivel' | 'negociacao' | 'arrendado';

export interface PaymentTerms {
  fullPaymentOnly: boolean;
  allowInstallments: boolean; // Mantido por compatibilidade de schema, mas não usado na UI de arrendamento
  minDownPaymentValue: number;
  maxDurationMonths: number;
}

export type CommissionStrategy = 'add_to_tenant' | 'absorb_by_landlord';

export interface Property {
  id: string;
  title: string;
  description: string;
  type: PropertyType;
  transactionType: TransactionType;
  location: string;
  basePrice: number; // Valor da renda mensal base
  finalPrice: number; // Valor da renda mensal com taxa
  commissionStrategy: CommissionStrategy;
  price: number; // Alias para finalPrice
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
