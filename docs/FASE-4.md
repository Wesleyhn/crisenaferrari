# Fase 4 — Contas de torcedores

Torcedores criam conta com **Google** ou com um **link mágico** no e-mail (sem senha),
escolhem nome de exibição e piloto favorito, e podem apagar tudo sozinhos (LGPD).

## Como funciona

```
Navegador ──(Entrar com Google / link no e-mail)──► Supabase Auth
                                                        │
              /auth/callback  ◄──── código de uso único ┘
                    │ troca o código pela sessão (cookies)
                    │ cria o perfil no Payload (coleção "fans") no 1º login
                    ▼
                 /conta  ── Server Actions ──► Payload (perfil) / auth.users (apagar)
```

- **Login**: Supabase Auth. Guarda e-mails e sessões; nós não guardamos senha nenhuma.
- **Perfil**: coleção `fans` do Payload (aparece no painel em *Comunidade → Torcedores*).
  Ligada ao Supabase pelo `authId`. Sem e-mail, foto ou telefone (mínimo de dados).
- **Sessão**: cookies `sb-…`. O `src/proxy.ts` renova o token nas páginas de conta.
  As páginas públicas continuam estáticas: quem decide se o menu mostra "Entrar" ou
  "Minha conta" é o navegador, olhando se o cookie existe.

| Página | O que faz |
| --- | --- |
| `/entrar` | Botão do Google, formulário do link mágico, aceite da política |
| `/auth/callback` | Volta do login: troca o código pela sessão e cria o perfil |
| `/conta` | Editar nome e piloto favorito, sair, apagar a conta |
| `/privacidade` | Política de privacidade (LGPD), com link no rodapé |

## Proteções

| Risco | Proteção | Onde |
| --- | --- | --- |
| Cookie forjado | `getClaims()` confere a assinatura do token | `src/lib/fans.ts` |
| Alguém chamar a Server Action direto | Cada ação confere o login e valida os dados de novo | `conta/actions.ts` |
| Ler perfis pela API do Payload | `/api/fans` só para quem está no painel | `collections/Fans.ts` |
| Ler a tabela com a chave pública | RLS ligado, sem políticas | migração `torcedores` |
| Link de login levando a site falso | `safeNext` só aceita caminhos do próprio site | `src/lib/fans.ts` |
| Robô pedindo links em massa | Campo-armadilha invisível + limites do Supabase por IP | `entrar/LoginForm.tsx` |
| Código de login interceptado | Fluxo PKCE: o código só vale no navegador que pediu | `auth/callback/route.ts` |
| Torcedor abusivo | Caixa "Bloqueado" no painel impede editar o perfil | `collections/Fans.ts` |

O pedido de login sai **do navegador** direto para o Supabase. Se saísse do nosso
servidor, todos os torcedores apareceriam com o mesmo IP (o da Vercel) e os limites
anti-abuso do Supabase bloqueariam todo mundo junto.

## Configuração que você faz (uma vez)

Nenhum destes valores passa pelo chat. Siga na ordem.

### 1. Supabase: endereços permitidos

Supabase → **Authentication → URL Configuration**

- **Site URL**: `https://crisenaferrari.com.br`
- **Redirect URLs** (adicione as duas):
  - `https://crisenaferrari.com.br/auth/callback**`
  - `http://localhost:3000/auth/callback**`

### 2. Google: botão "Entrar com Google"

1. Abra [console.cloud.google.com](https://console.cloud.google.com) e crie um projeto
   (ex.: "Crise na Ferrari").
2. **Google Auth Platform → Branding**: nome do app "Crise na Ferrari", seu e-mail de suporte,
   domínio autorizado `crisenaferrari.com.br`, link da política
   `https://crisenaferrari.com.br/privacidade`.
3. **Audience**: tipo *External*, depois **Publish app** (senão só contas de teste entram).
4. **Clients → Create client** → *Web application*:
   - Authorized JavaScript origins: `https://crisenaferrari.com.br` e `http://localhost:3000`
   - Authorized redirect URIs: `https://ppodkvnzylltpuqrpiue.supabase.co/auth/v1/callback`
5. Copie o **Client ID** e o **Client secret** e cole em Supabase →
   **Authentication → Sign In / Providers → Google** (ative o provedor e salve).

### 3. Resend: e-mails do link mágico

O envio padrão do Supabase só manda e-mail para os membros do projeto. Para torcedores:

1. Crie a conta em [resend.com](https://resend.com) → **Domains → Add domain** →
   `crisenaferrari.com.br` (região São Paulo, se aparecer).
2. O Resend mostra alguns registros DNS (MX e TXT). Eles vão no painel de DNS da
   **Hostinger** (onde o domínio está). Depois clique em **Verify** no Resend.
3. **API Keys → Create** com permissão *Sending access*.
4. Supabase → **Authentication → Emails → SMTP Settings** → ative *Custom SMTP*:
   - Sender email: `nao-responda@crisenaferrari.com.br` · Sender name: `Crise na Ferrari`
   - Host `smtp.resend.com` · Port `465` · Username `resend` · Password: a API key

### 4. Supabase: e-mail em português

Supabase → **Authentication → Emails → Templates**. Use o mesmo modelo em
**Magic Link** e em **Confirm signup**:

- **Assunto**: `Seu link de acesso ao Crise na Ferrari`
- **Corpo**: copie todo o conteúdo de [`docs/emails/link-magico.html`](emails/link-magico.html)
  e cole na aba *Source*.

O e-mail segue o visual do site: fundo escuro, faixa verde-branca-vermelha, título em
Saira Condensed e botão vermelho. É feito com tabelas e estilos dentro das tags
(`style="..."`) porque Gmail e Outlook ignoram boa parte do CSS moderno. A fonte do site
aparece no Apple Mail e no iPhone; nos outros apps, cai para Arial.

O link do botão é `{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=email`.
`{{ .RedirectTo }}` é o endereço que o site pediu (`…/auth/callback?next=/conta`).
Com `token_hash`, o link funciona mesmo se o e-mail for aberto em outro aparelho.

### 5. Vercel: variáveis públicas

Em Production e Preview: `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
(os mesmos valores do `.env`). São públicas de propósito: vão para o navegador.
Variáveis `NEXT_PUBLIC_` entram no código **na hora do build**, então precisam existir
antes do deploy.

## Conceitos para estudar

| Conceito | Onde ver |
| --- | --- |
| Autenticação × autorização | `getAuthUser` (quem é) e `actions.ts` (o que pode) |
| OAuth 2.0 e fluxo PKCE | `LoginForm.tsx` (`signInWithOAuth`) e `auth/callback/route.ts` |
| Login sem senha (OTP / link mágico) | `LoginForm.tsx` (`signInWithOtp`) |
| JWT: access token e refresh token | `src/lib/supabase/proxy.ts` |
| Proxy do Next.js (antigo middleware) | `src/proxy.ts` e o `matcher` |
| Cookies e páginas dinâmicas × estáticas | `src/lib/supabase/server.ts`, saída do `npm run build` |
| Server Actions e `useActionState` | `conta/actions.ts` e `conta/AccountForms.tsx` |
| Open redirect | `safeNext` em `src/lib/fans.ts` |
| Row Level Security (RLS) | migração `20261213_224031_torcedores.ts` |
| LGPD: minimização, consentimento, exclusão | `/privacidade`, `Fans.ts`, `deleteFanAccount` |
| `useSyncExternalStore` | `useSignedIn` em `SiteNav.tsx` |
| HTML de e-mail (tabelas e estilos inline) | `docs/emails/link-magico.html` |
