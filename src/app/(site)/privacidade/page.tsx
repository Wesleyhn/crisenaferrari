import type { Metadata } from 'next'
import Link from 'next/link'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'

export const metadata: Metadata = {
  title: 'Política de privacidade',
  description: 'Quais dados o Crise na Ferrari guarda, para quê, e como apagar sua conta.',
}

// Atualize a data sempre que mudar o texto (a LGPD pede transparência sobre mudanças).
const UPDATED_AT = '29 de dezembro de 2026'
// Canal para pedidos sobre dados pessoais (LGPD, art. 18).
const CONTACT = { label: 'mensagem direta no Instagram @criseferrari', href: 'https://www.instagram.com/criseferrari/' }

const sections: { title: string; body: React.ReactNode }[] = [
  {
    title: 'Quem somos',
    body: (
      <p>
        O Crise na Ferrari é o site dos Burrinhos de Maranello, um grupo de torcedores da Ferrari. Somos os
        responsáveis (controladores) pelos dados descritos aqui.
      </p>
    ),
  },
  {
    title: 'O que guardamos',
    body: (
      <>
        <p>Ler o site não exige conta e não coletamos nada de quem só visita. Se você criar uma conta, guardamos:</p>
        <ul>
          <li>
            <strong>Seu e-mail</strong>, para você conseguir entrar. Fica só no sistema de login e não aparece para
            ninguém.
          </li>
          <li>
            <strong>Seu nome</strong>, que só você vê, em Minha conta. Não aparece no site nem no painel da equipe.
          </li>
          <li>
            <strong>O que você escolhe no perfil</strong>: nickname (o seu nome público, único no site), avatar (um capacete desenhado, não uma
            foto), os pilotos, a equipe e o carro do WEC que acompanha e, se quiser, o ano em que começou a acompanhar a F1. Tudo
            opcional, menos o nickname, e dá para mudar quando quiser.
          </li>
          <li>
            <strong>Seus palpites no bolão</strong>, se você jogar. Enquanto um GP está aberto, eles só entram na
            soma do gráfico de palpites mais feitos, sem nomes. A exceção é você compartilhar o seu: quem tiver o link vê
            o palpite, seu nickname e seu avatar, mesmo antes do prazo. Depois que fecha, aparecem na página do bolão com seu
            nickname, seu avatar e seus pontos.
          </li>
          <li>
            <strong>As ligas do bolão em que você está</strong>, se criar uma ou aceitar um convite. Se você for assinante, guardamos também até quando. Quem está na mesma liga
            vê seu nickname, seu avatar, seus pontos e se você já palpitou no GP aberto (não o que palpitou). Quem abre o link
            do convite vê o nome da liga, quantas pessoas há e o nickname de quem cuida dela. A equipe do site vê o nome da
            liga, quem cuida e o total de pessoas. Você pode sair quando quiser.
          </li>
          <li>
            <strong>Seus comentários no blog</strong>, se você comentar. Aparecem para todo mundo, na hora, com seu
            nickname, seu avatar e a data. Você pode apagar os seus quando quiser. A equipe pode ocultar comentários.
          </li>
          <li>
            <strong>Suas reações nos posts</strong> (Forza, Crise ou Burrada), se você reagir. No site aparece só o
            total de cada uma, sem dizer quem reagiu. Você pode trocar ou tirar a sua quando quiser.
          </li>
          <li>
            <strong>Seus votos nas enquetes</strong>, se você votar. Só aparecem as somas, no total e por torcida (e
            uma torcida só entra a partir de 5 votos). Nem a equipe do site vê, no painel, em que você votou.
          </li>
          <li>
            <strong>Denúncias que você fizer</strong>: a equipe vê qual comentário você denunciou; quem escreveu não
            fica sabendo que foi você.
          </li>
          <li>
            <strong>Se quer um perfil público</strong> (desligado até você ativar) e quando ativou. Com ele ligado,
            qualquer pessoa com o link vê seu nickname, avatar, desde quando acompanha a F1, pilotos, carro no
            WEC e posição no bolão. Ao desativar, a página sai do ar na hora, mas uma prévia já enviada em conversas
            (como no WhatsApp) pode continuar aparecendo lá.
          </li>
          <li>
            <strong>Seu número Prima Ora</strong>, se você estiver entre os 100 primeiros torcedores. Ele aparece ao lado
            do seu nickname onde você já aparece (bolão, comentários e perfil público). Na seção Prima Ora da página inicial, seu nickname,
            avatar e número só entram se você ativar em Minha conta, e saem em até 1 minuto quando você desativar. Guardamos a data
            em que você ativou.
          </li>
          <li>
            <strong>Capacetes especiais que você ganhou</strong>: os do bolão saem dos seus palpites, e guardamos os que a
            equipe liberar para você. Os outros só veem o que você estiver usando.
          </li>
          <li>
            <strong>Por qual parceria você veio</strong>, se pegar um capacete pelo link de um perfil parceiro, e se a sua conta
            era nova. Ao parceiro contamos só o total de pessoas, nunca quem são.
          </li>
          <li>
            <strong>Quando você usou a troca de piloto principal</strong> da temporada, para o site saber se ainda resta
            uma. Só você e a equipe do site têm acesso a essa data.
          </li>
          <li>
            <strong>Data em que aceitou esta política.</strong>
          </li>
          <li>
            <strong>Se quer receber a newsletter</strong> (desligada até você ativar), sobre quais assuntos e quando
            ativou.
          </li>
        </ul>
        <p>
          Se entrar com o Google, ele nos informa seu nome e e-mail. Guardamos só o primeiro nome, que você pode
          trocar. Não guardamos sua foto, telefone nem contatos.
        </p>
      </>
    ),
  },
  {
    title: 'Para que usamos',
    body: (
      <p>
        Para manter sua conta funcionando, mostrar seu perfil nas áreas da comunidade (o bolão e os
        comentários do blog), contar quantos torcedores acompanham cada piloto (só o total, sem dizer quem) e, só se você
        ativar, mandar a newsletter com os posts novos. Todo e-mail da newsletter tem um
        link para sair com um clique. Não vendemos dados, não mandamos propaganda e não usamos seus dados para anúncios. A base
        legal é o seu consentimento (LGPD, art. 7º, I), que você pode retirar a qualquer momento apagando a conta.
      </p>
    ),
  },
  {
    title: 'Cookies',
    body: (
      <p>
        Usamos apenas os cookies necessários para manter você logado. Não usamos cookies de análise, rastreamento ou
        publicidade. Para saber quais páginas são mais lidas, contamos visitas com a Vercel Web Analytics, que não usa
        cookies nem identifica quem visita: os números são sempre agregados (ex.: “300 visitas no post X”).
      </p>
    ),
  },
  {
    title: 'Com quem compartilhamos',
    body: (
      <>
        <p>Usamos serviços de terceiros para o site funcionar, que tratam os dados só em nosso nome:</p>
        <ul>
          <li>Supabase (banco de dados e login)</li>
          <li>Vercel (hospedagem do site)</li>
          <li>Resend (envio do e-mail com o link de acesso)</li>
          <li>Google (apenas se você escolher entrar com o Google)</li>
        </ul>
        <p>Esses serviços podem guardar os dados fora do Brasil, com proteções de segurança próprias.</p>
      </>
    ),
  },
  {
    title: 'Por quanto tempo',
    body: <p>Enquanto sua conta existir. Quando você apaga a conta, os dados são apagados na hora.</p>,
  },
  {
    title: 'Seus direitos',
    body: (
      <>
        <p>
          Pela LGPD (art. 18) você pode ver, corrigir e apagar seus dados. Em <Link href="/conta">Minha conta</Link> você
          muda o nome, o nickname, o piloto e a equipe favoritos e apaga a conta sozinho, sem precisar pedir a ninguém.
        </p>
        <p>
          Para qualquer outro pedido ou dúvida, fale com a gente por{' '}
          <a href={CONTACT.href} target="_blank" rel="noopener noreferrer">
            {CONTACT.label}
          </a>
          .
        </p>
      </>
    ),
  },
  {
    title: 'Menores de idade',
    body: <p>Se você tem menos de 18 anos, crie a conta com o conhecimento de um responsável.</p>,
  },
]

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="container m-auto max-w-2xl px-4 py-12">
        <PageIntro eyebrow={`Atualizada em ${UPDATED_AT}`} title="Privacidade.">
          A versão curta: guardamos o mínimo, não vendemos nada e você apaga tudo com um clique.
        </PageIntro>
        <div className="fade-in stagger-3 prose prose-crise max-w-none font-sans">
          {sections.map((s) => (
            <section key={s.title}>
              <h2>{s.title}</h2>
              {s.body}
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  )
}
