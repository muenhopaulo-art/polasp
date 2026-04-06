
/**
 * @fileOverview A Genkit flow for generating attractive and detailed property descriptions using AI.
 *
 * - generatePropertyDescription - A function that handles the property description generation process.
 * - GeneratePropertyDescriptionInput - The input type for the generatePropertyDescription function.
 * - GeneratePropertyDescriptionOutput - The return type for the generatePropertyDescription function.
 */

import {z} from 'genkit';

// Definimos apenas os schemas aqui para evitar importação pesada do 'ai' no cliente durante o build se possível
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
 */
export async function generatePropertyDescription(
  input: GeneratePropertyDescriptionInput
): Promise<GeneratePropertyDescriptionOutput> {
  try {
    // Importação dinâmica para evitar que o Webpack tente resolver Genkit no topo do arquivo
    const { ai } = await import('@/ai/genkit');
    
    // Tentamos definir e rodar o flow localmente no cliente
    const prompt = ai.definePrompt({
      name: 'generatePropertyDescriptionPrompt',
      input: {schema: GeneratePropertyDescriptionInputSchema},
      output: {schema: GeneratePropertyDescriptionOutputSchema},
      prompt: `Crie uma descrição atraente para um imóvel do tipo {{propertyType}} em {{location}}. 
               Tamanho: {{sizeInSquareMeters}}m2. Condição: {{currentCondition}}. Pagamento: {{paymentOptions}}.`,
    });

    const { output } = await prompt(input);
    return output!;
  } catch (e) {
    console.warn("AI Generation fallback active:", e);
    return { 
      description: `Excelente oportunidade de investimento! ${input.propertyType} localizado em ${input.location} com ${input.sizeInSquareMeters}m². Condição: ${input.currentCondition}. Ideal para quem busca segurança e valorização.`
    };
  }
}
