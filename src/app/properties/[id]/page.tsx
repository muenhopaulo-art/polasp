
import { redirect } from 'next/navigation';

/**
 * Para resolver o erro de build com 'output: export', precisamos fornecer
 * ao menos um parâmetro estático para rotas dinâmicas existentes.
 * No entanto, a aplicação agora utiliza a rota estática '/property-detail?id=...'
 * para maior flexibilidade no mobile.
 */
export async function generateStaticParams() {
  return [
    { id: '1' },
    { id: '2' },
    { id: '3' }
  ];
}

export default function Page({ params }: { params: { id: string } }) {
  // Redirecionamento seguro para a nova página de detalhes baseada em query params
  redirect(`/property-detail?id=${params.id}`);
}
