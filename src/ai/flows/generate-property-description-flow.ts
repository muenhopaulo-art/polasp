
/**
 * @fileOverview A Genkit flow for generating attractive and detailed property descriptions using AI.
 *
 * - generatePropertyDescription - A function that handles the property description generation process.
 * - GeneratePropertyDescriptionInput - The input type for the generatePropertyDescription function.
 * - GeneratePropertyDescriptionOutput - The return type for the generatePropertyDescription function.
 */

import {z} from 'zod';

// Definimos apenas os schemas aqui para evitar importação pesada do 'ai' no cliente durante o build
const GeneratePropertyDescriptionInputSchema = z.object({
  propertyType: z
    .enum(['terreno', 'casa inacabada', 'casa acabada'])
    .describe('O tipo de propriedade (terreno, casa inacabada ou casa acabada).'),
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
    .describe('As opções de pagamento disponíveis, por exemplo, "pagamento à vista" ou "parcelamento flexível".'),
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

/**
 * Função segura para o cliente que tenta usar o Genkit ou retorna um fallback.
 * Importante: Não usa 'use server' para permitir Static Export.
 */
export async function generatePropertyDescription(
  input: GeneratePropertyDescriptionInput
): Promise<GeneratePropertyDescriptionOutput> {
  try {
    // Importação dinâmica para evitar falhas no Webpack durante build estático
    const { ai } = await import('@/ai/genkit');
    
    const prompt = ai.definePrompt({
      name: 'generatePropertyDescriptionPrompt',
      input: {schema: GeneratePropertyDescriptionInputSchema},
      output: {schema: GeneratePropertyDescriptionOutputSchema},
      prompt: `Crie uma descrição atraente para um imóvel do tipo {{propertyType}} em {{location}}. 
               Tamanho: {{sizeInSquareMeters}}m2. Condição: {{currentCondition}}. Pagamento: {{paymentOptions}}. 
               Use um tom profissional e persuasivo, focado no mercado de Angola.`,
    });

    const { output } = await prompt(input);
    return output!;
  } catch (e) {
    console.warn("AI Generation fallback active (Building or offline):", e);
    // Fallback robusto para quando a IA não está disponível (como durante o build estático)
    return { 
      description: `Excelente oportunidade de investimento! Este imóvel do tipo ${input.propertyType} está localizado em ${input.location} com uma área total de ${input.sizeInSquareMeters}m². Condição atual: ${input.currentCondition}. Condições de pagamento: ${input.paymentOptions}. Uma excelente escolha para quem busca segurança e valorização no mercado imobiliário angolano.`
    };
  }
}
