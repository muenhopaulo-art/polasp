
'use server';
/**
 * @fileOverview A Genkit flow for generating attractive and detailed property descriptions using AI.
 *
 * - generatePropertyDescription - A function that handles the property description generation process.
 * - GeneratePropertyDescriptionInput - The input type for the generatePropertyDescription function.
 * - GeneratePropertyDescriptionOutput - The return type for the generatePropertyDescription function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GeneratePropertyDescriptionInputSchema = z.object({
  propertyType: z
    .enum(['terreno', 'casa inacabada', 'casa acabada'])
    .describe('O tipo de propriedade (terreno, casa inacabada ou casa acabada).'),
  transactionType: z
    .enum(['venda', 'arrendamento'])
    .optional()
    .describe('O tipo de negócio (venda ou arrendamento).'),
  location: z
    .string()
    .describe('A localização da propriedade, por exemplo, "Luanda" ou "Talatona".'),
  sizeInSquareMeters: z
    .number()
    .positive()
    .describe('O tamanho da propriedade em metros quadrados.'),
  amenities: z
    .array(z.string())
    .optional()
    .describe('Uma lista de comodidades ou características da propriedade (opcional).'),
  currentCondition: z
    .string()
    .describe('A condição atual da propriedade, por exemplo, "pronta a morar", "apenas estrutura" ou "com telhado".'),
  paymentOptions: z
    .string()
    .describe('As opções de pagamento disponíveis, por exemplo, "pagamento à vista", "parcelamento flexível" ou "renda mensal".'),
  uniqueSellingPoints: z
    .array(z.string())
    .optional()
    .describe('Pontos de venda únicos que o vendedor deseja destacar (opcional).'),
});

export type GeneratePropertyDescriptionInput = z.infer<
  typeof GeneratePropertyDescriptionInputSchema
>;

const GeneratePropertyDescriptionOutputSchema = z.object({
  description: z.string().describe('A descrição gerada da propriedade.'),
});

export type GeneratePropertyDescriptionOutput = z.infer<
  typeof GeneratePropertyDescriptionOutputSchema
>;

const prompt = ai.definePrompt({
  name: 'generatePropertyDescriptionPrompt',
  input: { schema: GeneratePropertyDescriptionInputSchema },
  output: { schema: GeneratePropertyDescriptionOutputSchema },
  prompt: `Você é um corretor de imóveis especialista no mercado de Angola trabalhando para a polasp.
  Crie uma descrição atraente e profissional para o seguinte imóvel:
  
  Tipo: {{propertyType}}
  Negócio: {{transactionType}}
  Localização: {{location}}
  Tamanho: {{sizeInSquareMeters}}m²
  Condição: {{currentCondition}}
  Pagamento/Renda: {{paymentOptions}}
  
  Instruções:
  - Se for Venda: Destaque a segurança do negócio mediado pela polasp e a valorização da zona.
  - Se for Arrendamento: Destaque o conforto, a facilidade de entrada e a mediação segura do contrato.
  - Use um tom persuasivo e profissional adaptado ao mercado angolano.`,
});

export async function generatePropertyDescription(
  input: GeneratePropertyDescriptionInput
): Promise<GeneratePropertyDescriptionOutput> {
  try {
    const { output } = await prompt(input);
    return output!;
  } catch (e) {
    console.error("Erro na geração de IA:", e);
    const msg = input.transactionType === 'arrendamento' 
      ? `Excelente oportunidade de arrendamento em ${input.location}!` 
      : `Excelente oportunidade de investimento em ${input.location}!`;
      
    return { 
      description: `${msg} Este imóvel do tipo ${input.propertyType} possui ${input.sizeInSquareMeters}m² de área total. Condição atual: ${input.currentCondition}. Condições: ${input.paymentOptions}. Entre em contacto com a polasp para garantir este negócio seguro.`
    };
  }
}
