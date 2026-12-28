import Link from 'next/link'

// O convite curto de quem tentou reagir ou votar sem conta.
export default function AccountInvite({ slug, action }: { slug: string; action: string }) {
  return (
    <>
      {action} é para quem tem conta.{' '}
      <Link href={`/entrar?modo=criar&next=/blog/${slug}`} className="text-c1 underline">
        Criar conta grátis
      </Link>{' '}
      ou{' '}
      <Link href={`/entrar?next=/blog/${slug}`} className="text-c1 underline">
        entrar
      </Link>
    </>
  )
}
