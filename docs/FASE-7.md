# Fase 7: login com senha e painel com o login do site

## O problema

Até aqui, quem não usava o Google entrava pelo **link mágico**: cada login mandava um
e-mail. O e-mail sai pelo Resend, que no plano grátis tem limite por dia e por mês
(dividido com a newsletter). Com mais torcedores, isso ia exigir um plano pago.

## A solução

| Ação | Manda e-mail? |
| --- | --- |
| Entrar com Google | Não |
| Entrar com e-mail e senha | Não |
| Criar conta com e-mail e senha | 1 vez (confirmar que o e-mail é seu) |
| Esqueci a senha | Só quando a pessoa pede |

Uma vez logada, a pessoa continua logada naquele aparelho (o Supabase renova a
sessão sozinho). Quem sempre usou o link mágico não perde a conta: em **Esqueci a senha**
recebe um link, cria a senha e, dali em diante, entra sem e-mail.

E os ADMs: quem está logado no site com o mesmo e-mail de alguém da **Equipe do site**
abre o `/admin` direto, sem a senha do painel. No site aparece o atalho **Painel**
(menu e Minha conta).

## O que foi feito

| Parte | Onde |
| --- | --- |
| Tela de login: Google + "Já tenho conta / Criar conta" + "Esqueci a senha" | `src/app/(site)/entrar/LoginForm.tsx` |
| Retorno do login (também para login com senha, que não tem código) | `src/app/auth/callback/route.ts` |
| Criar ou trocar a senha | `src/app/(site)/conta/senha/` |
| Atalho "Painel" para ADMs | `src/components/SiteNav.tsx`, `src/lib/use-staff.ts`, `src/app/api/me/painel/route.ts` |
| Quem é da equipe? (e-mail igual ao de Usuários do painel) | `isStaff` em `src/lib/fans.ts` |
| Painel aceitando o login do site | `src/lib/supabase/payload-strategy.ts` + `auth.strategies` em `src/collections/Users.ts` |
| Sessão renovada também no `/admin` e na `/api` | `matcher` em `src/proxy.ts` |
| E-mail "Crie sua senha" | `docs/emails/redefinir-senha.html` |

## Configurar no Supabase (uma vez)

1. **Authentication → Sign In / Providers → Email**
   - *Enable Email provider*: ligado (já está).
   - *Confirm email*: **ligado**. Sem isso, qualquer um cria conta com o e-mail de outra
     pessoa (e o painel confiaria nesse e-mail).
   - *Minimum password length*: **8** (o site já pede 8; assim o servidor também exige).
2. **Authentication → Emails → Templates → Reset Password**
   - **Assunto**: `Crie sua senha no Crise na Ferrari`
   - **Corpo**: copie todo o conteúdo de [`docs/emails/redefinir-senha.html`](emails/redefinir-senha.html)
     e cole na aba *Source*.
   - O botão usa `type=recovery` (o de login usa `type=email`).
3. Nada muda em *URL Configuration*: o `**` no fim de `/auth/callback**` já cobre o link novo.

## Como o painel aceita o login do site

O Payload deixa cada coleção com login ter **estratégias** extras. Em cada pedido ao
painel ele tenta, em ordem: as estratégias da coleção → o login próprio dele (JWT).

A nossa estratégia (`supabaseStrategy`):

1. ignora pedidos vindos de outro site (cabeçalho `Sec-Fetch-Site: cross-site`), para
   um site malicioso não agir em nome do ADM (CSRF);
2. lê os cookies `sb-…` e confere o token com `getClaims` (assinatura verificada);
3. procura em **Usuários** alguém com o mesmo e-mail;
4. achou → o painel abre como essa pessoa, com a função dela (admin ou editor).

Ela só **lê** a sessão. Quem renova o token (e grava cookies novos) é o proxy, que
agora também roda em `/admin` e `/api`. Se a estratégia renovasse por conta própria sem
gravar o cookie, o Supabase veria o mesmo "refresh token" usado duas vezes e derrubaria
a sessão do site.

Detalhe: o botão **Sair** do painel encerra só o login próprio do Payload. Logado no
site, o painel continua aberto; para sair de tudo, use **Sair da conta** em Minha conta.

## Conceitos para estudar

| Conceito | Onde ver |
| --- | --- |
| Senhas no Supabase Auth (`signUp`, `signInWithPassword`, `resetPasswordForEmail`, `updateUser`) | `LoginForm.tsx`, `PasswordForm.tsx` |
| Confirmação de e-mail e por que ela protege | seção "Configurar no Supabase" |
| Não revelar quem tem conta (mesma mensagem para e-mail inexistente e senha errada) | `errorMessage` em `LoginForm.tsx` |
| `autocomplete="new-password"` / `"current-password"` (gerenciadores de senha) | `LoginForm.tsx` |
| Login único (SSO) com estratégia de autenticação do Payload | `payload-strategy.ts` |
| CSRF e `Sec-Fetch-Site` | `payload-strategy.ts` |
| Rotação de refresh token (por que só o proxy renova) | `src/proxy.ts`, `src/lib/supabase/proxy.ts` |
| Pedir dado pessoal sem quebrar a página estática (fetch no navegador + cache na memória) | `use-staff.ts` |
