# Crise na Ferrari

Site dos Burrinhos de Maranello: [crisenaferrari.com.br](https://crisenaferrari.com.br).

Feito com Next.js (App Router), React, TypeScript e Tailwind CSS v4.

## Rodando localmente

```bash
npm install
npm run dev
```

Abra http://localhost:3000.

## Onde mexer

| O quê | Onde |
| --- | --- |
| Páginas | `src/app/` (cada pasta vira uma rota: `comunidade/page.tsx` → `/comunidade`) |
| Título, descrição, ícones e fontes do site | `src/app/layout.tsx` |
| Cores, fontes e animações | `src/app/globals.css` |
| Componentes reaproveitados | `src/components/` |
| Análises da temporada | `src/data/analises.ts` |
| Fotos do carrossel | `public/carrossel/` (a ordem segue o nome do arquivo) |
| Regras do grupo | `src/app/comunidade/page.tsx` |

## Scripts

- `npm run dev`: servidor de desenvolvimento
- `npm run build`: gera a versão de produção
- `npm run lint`: confere o código com o ESLint
