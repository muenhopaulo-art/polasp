export type PropertyType = 'terreno' | 'casa inacabada' | 'casa acabada';

export interface PaymentTerms {
  fullPaymentOnly: boolean;
  allowInstallments: boolean;
  minDownPaymentValue: number; // Alterado de porcentagem para valor fixo
  maxDurationMonths: number;
}

export type CommissionStrategy = 'add_to_buyer' | 'absorb_by_seller';

export interface Property {
  id: string;
  title: string;
  description: string;
  type: PropertyType;
  location: string;
  basePrice: number; // Preço definido pelo vendedor
  finalPrice: number; // Preço que o comprador vê (com ou sem taxa adicionada)
  commissionStrategy: CommissionStrategy;
  price: number; // Mantido por compatibilidade, será igual ao finalPrice
  sizeInSquareMeters: number;
  images: string[];
  amenities: string[];
  currentCondition: string;
  paymentTerms: PaymentTerms;
  allowNegotiation: boolean; // Se o vendedor permite negociar o preço
  sellerId: string;
  sellerName: string;
  sellerPhone: string;
  createdAt: string;
}
