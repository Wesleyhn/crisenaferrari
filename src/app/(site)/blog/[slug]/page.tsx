import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PostsSection from '@/components/PostsSection'
import PostTopics from '@/components/f1/PostTopics'
import {
  asMedia,
  authorName,
  formatDate,
  getPostBySlug,
  getPublishedPosts,
  getRelatedPosts,
} from '@/lib/payload'
import Comments from './Comments'

// [slug] entre colchetes é uma rota dinâmica: /blog/qualquer-coisa cai aqui,
// e o valor chega em `params.slug`.
type Props = { params: Promise<{ slug: string }> }

// Gera no build uma página estática para cada post publicado.
// Posts novos (publicados depois do build) são gerados na primeira visita.
export async function generateStaticParams() {
  const posts = await getPublishedPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

// Título, descrição e imagem de prévia (WhatsApp, X) próprios de cada post.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) return { title: 'Página não encontrada' }

  const cover = asMedia(post.coverImage)
  const ogImage = cover?.sizes?.og?.url ?? cover?.url
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt ?? undefined,
      ...(ogImage && { images: [{ url: ogImage, alt: cover?.alt }] }),
    },
  }
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) notFound() // mostra src/app/(site)/not-found.tsx

  const cover = asMedia(post.coverImage)
  const related = await getRelatedPosts(post)

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />

      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        <article className="mx-auto max-w-3xl">
          <Link href="/blog" className="fade-in font-sans text-sm text-c5 transition-colors hover:text-c1">
            ← Todos os posts
          </Link>
          <p className="fade-in stagger-1 mt-8 font-mono text-xs text-c5">
            <time dateTime={post.publishedAt ?? undefined}>{formatDate(post.publishedAt)}</time>
            {authorName(post.author) && ` · por ${authorName(post.author)}`}
          </p>
          <h1 className="fade-in stagger-2 mt-2 font-display text-6xl font-bold text-balance text-c1 max-md:text-4xl">
            {post.title}
          </h1>
          <p className="fade-in stagger-3 mt-4 font-sans text-lg leading-relaxed text-c5">{post.excerpt}</p>

          {cover?.url && (
            <div className="fade-in stagger-4 relative mt-8 aspect-video w-full overflow-hidden rounded-xl bg-b2">
              <Image
                src={cover.url}
                alt={cover.alt}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
              />
            </div>
          )}

          {/* Converte o conteúdo do editor do painel (formato Lexical) em HTML. */}
          <RichText
            data={post.content}
            className="fade-in stagger-5 prose prose-lg prose-crise mt-10 max-w-none font-sans"
          />

          <PostTopics post={post} className="fade-in stagger-6 mt-12 border-t border-b3 pt-8" />
        </article>

        <Comments postId={post.id} slug={post.slug} />

        <PostsSection
          eyebrow="Continue lendo"
          title="Posts relacionados"
          posts={related}
          className="mt-20 border-t border-b3 pt-12"
        />
      </main>

      <Footer />
    </div>
  )
}
