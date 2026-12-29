'use client'

import { install, useInstallState } from '@/lib/use-install'

const steps = 'mt-2 flex list-decimal flex-col gap-1.5 pl-5 text-c5'
const strong = 'font-medium text-c1'

// "Instalar o app", em Minha conta: mostra só o caminho do aparelho da pessoa.
export default function InstallApp() {
  const state = useInstallState()

  if (state === 'app') {
    return <p className="font-sans text-sm text-c1">Você já está usando o app. Forza!</p>
  }

  return (
    <div className="flex flex-col gap-5 font-sans text-sm text-c5">
      <p className="leading-relaxed">
        O site vira um ícone na tela inicial e abre em tela cheia, como um aplicativo. É grátis, não passa por loja e se atualiza sozinho.
      </p>
      <div aria-live="polite" className="flex flex-col gap-5">
        {state === 'installed' && <p className="text-c1">Pronto! Procure o ícone CF entre os seus aplicativos.</p>}
        {state === 'button' && (
          <button
            type="button"
            onClick={install}
            className="flex h-12 cursor-pointer items-center justify-center rounded-xl bg-P4 px-6 font-medium text-c1 transition-colors hover:bg-P2 md:self-start"
          >
            Instalar o app
          </button>
        )}
        {(state === 'ios' || state === 'desktop') && <IosSteps />}
        {(state === 'android' || state === 'desktop') && <AndroidSteps />}
      </div>
    </div>
  )
}

function IosSteps() {
  return (
    <div>
      <h3 className={strong}>No iPhone e no iPad</h3>
      <ol className={steps}>
        <li>
          Abra o site no <span className={strong}>Safari</span>. Se chegou pelo X ou pelo Instagram, saia do navegador deles antes.
        </li>
        <li>
          Toque em <span className={strong}>Compartilhar</span>, o quadrado com a seta para cima. Não achou? Ele fica dentro do botão de três pontos.
        </li>
        <li>
          Role a lista e escolha <span className={strong}>Adicionar à Tela de Início</span>. Depois, toque em Adicionar.
        </li>
      </ol>
      <p className="mt-2 text-xs">Na primeira vez que abrir pelo ícone, pode ser preciso entrar na conta de novo.</p>
    </div>
  )
}

function AndroidSteps() {
  return (
    <div>
      <h3 className={strong}>No Android</h3>
      <ol className={steps}>
        <li>
          Abra o site no <span className={strong}>Chrome</span>.
        </li>
        <li>Toque no botão de três pontos, no alto da tela.</li>
        <li>
          Escolha <span className={strong}>Instalar app</span> ou <span className={strong}>Adicionar à tela inicial</span>.
        </li>
      </ol>
    </div>
  )
}
