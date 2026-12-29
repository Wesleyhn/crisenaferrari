# Fase 13 — O site como app (PWA)

PWA (Progressive Web App) é um site que a pessoa instala no celular: ganha ícone, abre em tela cheia e não passa por loja.
É o mesmo site: publicou uma versão nova, o app já está atualizado.

| Arquivo | Papel |
| --- | --- |
| `public/site.webmanifest` | O "RG" do app: nome, ícones, cores e em que página ele abre |
| `public/sw.js` | O service worker: mostra a tela sem internet |
| `public/sem-internet.html` | A tela sem internet, com o estilo dentro dela mesma |
| `src/components/PwaSetup.tsx` | Liga o service worker e escuta o aviso de instalação |
| `src/lib/install.ts` | Descobre o aparelho (testes em `install.test.ts`) |
| `src/lib/use-install.ts` | Diz à tela se dá para instalar, ou se o site já está instalado |
| `src/app/(site)/conta/InstallApp.tsx` | "Instalar o app", em Minha conta |

## Decisões

- **O service worker guarda só a tela sem internet.** Guardar páginas deixaria o site abrir sem conexão, mas mostraria
  notícia velha e palpite que já mudou.
- **O painel, a API e o login não passam por ele.** Um erro ali não pode atrapalhar quem está publicando ou entrando.
- **Cada aparelho vê o próprio caminho.** No Chrome, o site abre a janela de instalação com um botão. O Safari não permite
  isso, então no iPhone o site ensina os passos.
- **Só funciona no site publicado** (ou depois de `npm run build`). Em `npm run dev` o service worker fica desligado.

## Conceitos para estudar

- **Service worker**: um script que o navegador roda separado da página e que pode responder no lugar da rede. Exige HTTPS.
- **Ciclo de vida**: `install` (guarda os arquivos), `activate` (apaga os antigos) e `fetch` (cada pedido).
- **Cache API**: é diferente do cache comum do navegador, porque é o seu código que decide o que entra e o que sai.
- **Ícone "maskable"**: o Android corta o ícone em círculo, gota ou quadrado. Essa versão tem mais margem para não cortar o CF.
- **`useSyncExternalStore`**: o jeito do React de ler algo que vive fora dele, como o aviso de instalação do navegador.

## Mudanças futuras

- Mudou `sem-internet.html`? Troque o número de `CACHE` em `sw.js`, senão os celulares ficam com a versão antiga.
- Precisa desligar o service worker? Não basta apagar `sw.js`: quem já tem continua com ele. Publique no lugar um `sw.js`
  que chama `self.registration.unregister()`.
- Notificações: usam este mesmo service worker (evento `push`), mais uma tabela com os celulares que aceitaram.
  No iPhone, só funcionam com o site instalado.
