import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import { asMedia, authorName, formatDate, getPublishedPosts } from '@/lib/payload'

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
          {posts.map((post, i) => {
            const cover = asMedia(post.coverImage)
            const coverSrc = cover?.sizes?.card?.url ?? cover?.url
            return (
              <li
                key={post.id}
                className="fade-in"
                style={{ '--stagger': Math.min(i + 3, 8) } as CSSProperties}
              >
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-b3 bg-b2 transition-colors hover:border-b4 hover:bg-b3"
                >
                  {coverSrc && (
                    <div className="relative aspect-video w-full bg-b3">
                      <Image
                        src={coverSrc}
                        alt={cover?.alt ?? ''}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col gap-3 p-6">
                    <span className="font-mono text-xs text-c5">
                      {formatDate(post.publishedAt)}
                      {authorName(post.author) && ` · ${authorName(post.author)}`}
                    </span>
                    <h2 className="font-display text-3xl font-semibold text-c1">{post.title}</h2>
                    <p className="flex-1 font-sans text-sm leading-relaxed text-c5">{post.excerpt}</p>
                    <span className="font-sans text-sm font-medium text-c1 transition-colors group-hover:text-P4">
                      Ler →
                    </span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </main>

      <Footer />
    </div>
  )
}
