import { Property } from '@/types/property';
import { PlaceHolderImages } from './placeholder-images';

export const MOCK_PROPERTIES: Property[] = [
  {
    id: '1',
    title: 'Terreno Espaçoso em Talatona',
    description: 'Excelente oportunidade de investimento em uma das zonas mais nobres de Luanda. Terreno plano, pronto para construir, com documentação em dia.',
    type: 'terreno',
    location: 'Talatona, Luanda',
    basePrice: 15000000,
    finalPrice: 16500000,
    commissionStrategy: 'add_to_buyer',
    price: 16500000,
    sizeInSquareMeters: 600,
    images: [PlaceHolderImages[0].imageUrl],
    amenities: ['Eletricidade próxima', 'Água canalizada', 'Acesso asfáltico'],
    currentCondition: 'Limpo e vedado',
    paymentTerms: {
      fullPaymentOnly: false,
      allowInstallments: true,
      minDownPaymentPercentage: 30,
      maxDurationMonths: 60 
    },
    allowNegotiation: true,
    sellerId: 's1',
    sellerName: 'António Luanda',
    sellerPhone: '+244 923 000 000',
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    title: 'Vivenda Inacabada V3 no Camama',
    description: 'Casa em fase de acabamentos, com estrutura sólida e telhado já colocado. Ideal para quem deseja personalizar o seu futuro lar.',
    type: 'casa inacabada',
    location: 'Camama, Luanda',
    basePrice: 8500000,
    finalPrice: 8500000,
    commissionStrategy: 'absorb_by_seller',
    price: 8500000,
    sizeInSquareMeters: 450,
    images: [PlaceHolderImages[3].imageUrl],
    amenities: ['Quintal vasto', 'Garagem para 2 carros', 'Tanque de água'],
    currentCondition: 'Com telhado e paredes levantadas',
    paymentTerms: {
      fullPaymentOnly: false,
      allowInstallments: true,
      minDownPaymentPercentage: 50,
      maxDurationMonths: 24 
    },
    allowNegotiation: false,
    sellerId: 's2',
    sellerName: 'Maria José',
    sellerPhone: '+244 912 111 222',
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    title: 'Lote Estratégico em Benfica',
    description: 'Terreno de esquina em área de grande crescimento. Perfeito para fins residenciais ou comerciais de pequeno porte.',
    type: 'terreno',
    location: 'Benfica, Luanda',
    basePrice: 5200000,
    finalPrice: 5720000,
    commissionStrategy: 'add_to_buyer',
    price: 5720000,
    sizeInSquareMeters: 300,
    images: [PlaceHolderImages[2].imageUrl],
    amenities: ['Zona habitada', 'Transporte público próximo'],
    currentCondition: 'Natural',
    paymentTerms: {
      fullPaymentOnly: true,
      allowInstallments: false,
      minDownPaymentPercentage: 100,
      maxDurationMonths: 3 
    },
    allowNegotiation: true,
    sellerId: 's3',
    sellerName: 'Carlos Bumba',
    sellerPhone: '+244 931 333 444',
    createdAt: new Date().toISOString()
  }
];
