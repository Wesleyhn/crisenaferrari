import Link from 'next/link'
import JoinGroup from '@/components/JoinGroup'

// Acesso ao grupo do WhatsApp, em Minha conta. O convite vem da variável WHATSAPP_GROUP_URL
// (.env e Vercel). Roda no servidor, dentro de uma página que exige login, então o link não
// aparece no código do site nem para quem não tem conta.
export default function GroupAccess() {
  const url = process.env.WHATSAPP_GROUP_URL

  return (
    <div className="flex flex-col gap-4 font-sans text-sm text-c5">
      <p className="leading-relaxed">
        É onde a resenha acontece: corridas, estratégia e muita reclamação. Antes de entrar, leia as{' '}
        <Link href="/comunidade" className="text-c1 underline">
          regras do grupo
        </Link>
        .
      </p>
      {url ? <JoinGroup url={url} /> : <p className="text-c1">O convite está sendo atualizado. Volte daqui a pouco.</p>}
    </div>
  )
}
