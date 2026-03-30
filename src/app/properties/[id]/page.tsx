import { redirect } from 'next/navigation';

export async function generateStaticParams() {
  // Retornamos um placeholder para satisfazer o build estático.
  // A navegação real agora é feita via query params em /property-detail.
  return [{ id: 'placeholder' }];
}

export default function Page({ params }: { params: { id: string } }) {
  // Redirecionamento de segurança caso alguém acesse o link antigo
  redirect(`/property-detail?id=${params.id}`);
}
