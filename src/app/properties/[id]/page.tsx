import { redirect } from 'next/navigation';
import { use } from 'react';

/**
 * Para resolver o erro de build com 'output: export', fornecemos 
 * parâmetros estáticos. O Capacitor precisa disto para saber quais 
 * pastas criar na pasta 'out'.
 */
export async function generateStaticParams() {
  return [
    { id: '1' },
    { id: '2' },
    { id: '3' }
  ];
}

// No Next.js 15, params é uma Promise
export default function Page({ params }: { params: Promise<{ id: string }> }) {
  // Extraímos o ID usando o hook 'use' para garantir compatibilidade com o build
  const resolvedParams = use(params);
  
  // Redirecionamento seguro para a nova página de detalhes baseada em query params
  // Útil para o LarAngola funcionar de forma flexível no mobile
  redirect(`/property-detail?id=${resolvedParams.id}`);
}