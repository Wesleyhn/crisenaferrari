# Fase 1: migrar para Next.js

O site inteiro já roda em Next.js neste branch (`fase-1-nextjs`).
**O site no ar não muda** até o domínio ser apontado para a Vercel (passo 8).

## Feito
- [x] Projeto fora do iCloud (`~/Sites/crisenaferrari`). O build agora leva segundos.
- [x] Footer, Header e LinkCards portados (você fez os três).
- [x] Home com carrossel lendo as fotos de `public/carrossel/` no servidor.
- [x] `/comunidade` com `metadata` e o checkbox separado em `JoinGroup`.
- [x] `/analises` com os dados em `src/data/analises.ts`.
- [x] Página 404 (`src/app/not-found.tsx`), que substitui o redirecionamento do site antigo.
- [x] Limpeza: `legacy/`, `.htaccess` e o workflow de deploy da Hostinger removidos.
- [x] `npm run build` e `npm run lint` sem erros.

## Falta
### 8. Vercel (você, no navegador)
- [ ] Em vercel.com → **Add New → Project**, importe `Wesleyhn/crisenaferrari`.
      A Vercel reconhece o Next sozinha; não precisa mudar nenhuma configuração.
- [ ] Em **Settings → Git**, deixe `main` como branch de produção.
- [ ] Abra o link de prévia do branch `fase-1-nextjs` e compare com o site atual.
- [ ] Depois: apontar `crisenaferrari.com.br` para a Vercel (DNS na Hostinger, fazemos juntos).
      O e-mail do domínio continua na Hostinger.

## Guia de estudo: onde cada conceito aparece no código
Use esta lista junto com as aulas da Alura: estude o conceito e depois abra o arquivo.

| Conceito | Onde ver |
| --- | --- |
| Roteamento por pastas (App Router) | `src/app/comunidade/page.tsx` → `/comunidade` |
| Layout compartilhado | `src/app/layout.tsx` (envolve todas as páginas) |
| Metadata API (título, descrição, Open Graph) | `metadata` em `layout.tsx` e em cada `page.tsx` |
| Server Components (padrão) | `Footer.tsx`, `Header.tsx`, todas as `page.tsx` |
| Client Components (`'use client'`) | `ImageCarousel.tsx`, `JoinGroup.tsx` |
| Servidor busca dados → passa por props | `getSlides()` em `src/app/page.tsx` → `<ImageCarousel slides={...} />` |
| Ler arquivos com Node (`fs`, `path`) | `src/app/page.tsx` |
| `next/link` (navegação sem recarregar) | `Header.tsx`, `LinkCards.tsx` |
| `next/image` (otimização de imagem) | `ImageCarousel.tsx`, `src/app/analises/page.tsx` |
| `next/font` (fontes sem pular layout) | `src/app/layout.tsx` + `@theme inline` em `globals.css` |
| Página 404 | `src/app/not-found.tsx` |
| Geração estática | `npm run build` mostra `○ (Static)` em cada rota |
| Hooks `useState` / `useEffect` | `ImageCarousel.tsx` (timer) e `JoinGroup.tsx` (checkbox) |
| TypeScript: tipos e props | `type Slide`, `type Analise`, props com `{ className?: string }` |
| Tailwind v4 com tokens próprios | `@theme` em `globals.css` (cores `b1`, `c1`, `P1`...) |

Cursos da Alura que cobrem isso: React (componentes, props, hooks), TypeScript,
Next.js App Router e Tailwind CSS.

## Comandos
```bash
npm run dev     # http://localhost:3000
npm run build   # confere se tudo compila
npm run lint    # confere boas práticas
```
