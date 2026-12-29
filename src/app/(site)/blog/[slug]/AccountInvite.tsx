import Link from 'next/link'

// O convite curto de quem tentou reagir ou votar sem conta.
// anchor: o trecho do post para onde a pessoa volta (%23 é o # dentro de um parâmetro).
export default function AccountInvite({ slug, action, anchor }: { slug: string; action: string; anchor?: string }) {
  const next = `/blog/${slug}${anchor ? `%23${anchor}` : ''}`
  return (
    <>
      {action} é para quem tem conta.{' '}
      <Link href={`/entrar?modo=criar&next=${next}`} className="text-c1 underline">
        Criar conta grátis
      </Link>{' '}
      ou{' '}
      <Link href={`/entrar?next=${next}`} className="text-c1 underline">
        entrar
      </Link>
    </>
  )
}
