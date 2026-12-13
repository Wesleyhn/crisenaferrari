import type { Metadata } from 'next'
import Link from 'next/link'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PostCard from '@/components/PostCard'
import { getPublishedPosts } from '@/lib/payload'

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Textos dos ADMs dos Burrinhos de Maranello sobre a Ferrari e a Fórmula 1.',
}

// Server Component que lê o banco no build. Quando um post é publicado no painel,
// o hook em src/collections/Posts.ts manda o Next refazer esta página.
export default async function Blog() {
  const posts = await getPublishedPosts()

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />

      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        <Link href="/" className="fade-in font-sans text-sm text-c5 transition-colors hover:text-c1">
          ← Voltar
        </Link>
        <span className="fade-in stagger-1 mt-8 flex items-center gap-3 font-sans text-xs tracking-widest text-c5 uppercase">
          <span className="size-2 rounded-full bg-P4" aria-hidden="true" />
          Direto do box
        </span>
        <h1 className="fade-in stagger-2 mt-2 mb-10 font-display text-7xl font-bold text-c1 max-md:text-5xl">
          Blog.
        </h1>

        {posts.length === 0 && (
          <p className="fade-in stagger-3 font-sans text-c5">Os primeiros textos estão saindo do forno.</p>
        )}

        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <PostCard key={post.id} post={post} index={i} />
          ))}
        </ul>
      </main>

      <Footer />
    </div>
  )
}
