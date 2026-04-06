
/**
 * @fileOverview A Genkit flow for generating attractive and detailed property descriptions using AI.
 *
 * - generatePropertyDescription - A function that handles the property description generation process.
 * - GeneratePropertyDescriptionInput - The input type for the generatePropertyDescription function.
 * - GeneratePropertyDescriptionOutput - The return type for the generatePropertyDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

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
 * Nota: Devido à exportação estática (Capacitor), esta função tenta executar Genkit no cliente.
 * Se o plugin do Google AI exigir um ambiente seguro (API Key), pode falhar no telemóvel sem um backend.
 */
export async function generatePropertyDescription(
  input: GeneratePropertyDescriptionInput
): Promise<GeneratePropertyDescriptionOutput> {
  // Chamada direta do fluxo sem 'use server' para compatibilidade com build estático
  return generatePropertyDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePropertyDescriptionPrompt',
  input: {schema: GeneratePropertyDescriptionInputSchema},
  output: {schema: GeneratePropertyDescriptionOutputSchema},
  prompt: `Você é um copywriter imobiliário experiente em Angola, especializado em criar descrições atraentes e detalhadas para propriedades. Seu objetivo é destacar os pontos fortes de cada imóvel para atrair compradores potenciais.

Crie uma descrição de propriedade cativante com base nas seguintes informações:

Tipo de Propriedade: {{{propertyType}}}
Localização: {{{location}}}
Tamanho: {{{sizeInSquareMeters}}} metros quadrados
Condição Atual: {{{currentCondition}}}
Opções de Pagamento: {{{paymentOptions}}}

{{#if amenities}}
Comodidades/Características:
{{#each amenities}}- {{{this}}}
{{/each}}{{/if}}

{{#if uniqueSellingPoints}}
Pontos de Venda Únicos:
{{#each uniqueSellingPoints}}- {{{this}}}
{{/each}}{{/if}}

Sua descrição deve ser envolvente, detalhada e otimizada para o mercado imobiliário angolano. Destaque o potencial do {{{propertyType}}} e os benefícios de sua localização e características.`,
});

const generatePropertyDescriptionFlow = ai.defineFlow(
  {
    name: 'generatePropertyDescriptionFlow',
    inputSchema: GeneratePropertyDescriptionInputSchema,
    outputSchema: GeneratePropertyDescriptionOutputSchema,
  },
  async input => {
    try {
      const {output} = await prompt(input);
      return output!;
    } catch (e) {
      console.error("AI Generation failed in static build:", e);
      return { 
        description: `Imóvel do tipo ${input.propertyType} localizado em ${input.location} com ${input.sizeInSquareMeters}m2. Excelente oportunidade para investimento.`
      };
    }
  }
);
