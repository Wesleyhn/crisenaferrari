# Fase 1: migrar para Next.js

A base está pronta neste branch (`fase-1-nextjs`): Next.js 16, Tailwind, fontes
via `next/font`, metadados e tema. O site antigo está em `legacy/`, como referência.
**O site no ar não muda** até este branch entrar no `main`.

Marque cada tarefa com `[x]` quando terminar e me chame para revisar.

## Antes de tudo
- [ ] **Tirar o projeto do iCloud.** Dentro do iCloud Drive o build trava (mais de 10 min)
      porque o iCloud baixa/sincroniza arquivos sob demanda. Fora dele, leva 6 segundos.
      Sugestão: `~/Developer/crisenaferrari`. Depois de mover, abra a sessão na pasta nova
      e rode `npm install`.

## Tarefas (na ordem)

### 1. Footer
- [ ] Copie `legacy/src/components/Footer.tsx` para `src/components/Footer.tsx`.
- 💡 Não muda nada! Ele não tem estado nem cliques, então é um **Server Component**:
  roda só no servidor e não manda JavaScript para o navegador.

### 2. Header
- [ ] Copie para `src/components/Header.tsx` e troque o `Link` do React Router
      pelo do Next: `import Link from 'next/link'` e `to="/"` vira `href="/"`.

### 3. Home
- [ ] Transforme `legacy/src/pages/Welcome.tsx` em `src/app/page.tsx`.
- [ ] Porte `LinkCards` (mesma troca de `Link` da tarefa 2).
- 💡 Use o atalho `@/` nos imports: `import Footer from '@/components/Footer'`.

### 4. Carrossel (o desafio 🏆)
- [ ] O carrossel tem estado e timer, então precisa de `'use client'` na primeira linha.
- [ ] `import.meta.glob` é do Vite e **não existe no Next**. Resolva assim:
  1. mova as fotos para `public/carrossel/`;
  2. na `page.tsx` (Server Component), leia a pasta com `fs.readdirSync`;
  3. passe a lista para o carrossel como prop: `<ImageCarousel images={...} />`.
- 💡 Lição: o servidor pode ler arquivos; o navegador não. O servidor busca os dados
  e entrega para o componente interativo.

### 5. Página /comunidade
- [ ] Crie `src/app/comunidade/page.tsx`. Pasta = endereço.
- [ ] Troque o `usePageTitle` por `export const metadata = { title: 'Comunidade e regras' }`
      (o layout completa com "· Crise na Ferrari").
- [ ] Só o checkbox + botão precisa ser Client: separe em `src/components/JoinGroup.tsx`
      com `'use client'`. O resto da página continua no servidor.
- 💡 Por que separar? `metadata` só funciona em Server Components.

### 6. Página /analises
- [ ] Mova `legacy/src/data/analises.ts` para `src/data/` (inclui suas edições não commitadas).
- [ ] Crie `src/app/analises/page.tsx` com `metadata` próprio.

### 7. Limpeza
- [ ] Apague `legacy/`, `src/hooks/` (não precisa mais), `public/.htaccess`, `public/assets/`
      e `.github/workflows/deploy.yml`. A Vercel cuida de HTTPS, cache e deploy.
- [ ] `npm run build` e `npm run lint` sem erros.

### 8. Vercel
- [ ] Em vercel.com → **Add New → Project**, importe `Wesleyhn/crisenaferrari`.
- [ ] Abra o link de prévia do branch e compare com o site atual.
- [ ] Só depois: apontar o domínio (fazemos juntos).

## Comandos
```bash
npm run dev     # http://localhost:3000
npm run build   # confere se tudo compila
npm run lint    # confere boas práticas
```
