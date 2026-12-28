import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PostsSection from '@/components/PostsSection'
import SectionNav from '@/components/SectionNav'
import PostTopics from '@/components/f1/PostTopics'
import { siteUrl } from '@/lib/newsletter/token'
import {
  asMedia,
  authorName,
  formatDate,
  getPostBySlug,
  getPublishedPosts,
  getRelatedPosts,
} from '@/lib/payload'
import { outline, takeawayLines } from '@/lib/post-outline'
import type { Post } from '@/payload-types'
import Comments from './Comments'
import ReadingBar from './ReadingBar'
import Share from './Share'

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

// O subtítulo sai com o endereço que o outline() deu a ele, para o índice ter aonde levar.
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  heading: ({ node, nodesToJSX }) => {
    const Tag = node.tag
    return (
      <Tag id={(node as { anchor?: string }).anchor} className="scroll-mt-20">
        {nodesToJSX({ nodes: node.children })}
      </Tag>
    )
  },
})

const MIN_TOC = 3 // com menos capítulos que isso, o índice atrapalha mais do que ajuda

// Dados para o Google: que isto é um artigo, de quem e de quando (schema.org).
function articleData(post: Post, url: string) {
  const cover = asMedia(post.coverImage)
  const image = cover?.sizes?.og?.url ?? cover?.url
  const author = authorName(post.author)
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    ...(image && { image: [new URL(image, url).href] }),
    datePublished: post.publishedAt ?? post.createdAt,
    dateModified: post.updatedAt,
    ...(author && { author: { '@type': 'Person', name: author } }),
    publisher: { '@type': 'Organization', name: 'Crise na Ferrari', url: siteUrl() },
    mainEntityOfPage: url,
    inLanguage: 'pt-BR',
  }
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) notFound() // mostra src/app/(site)/not-found.tsx

  const cover = asMedia(post.coverImage)
  const related = await getRelatedPosts(post)
  const { body, sources, toc, minutes } = outline(post.content)
  const takeaways = takeawayLines(post.takeaways)
  const hasToc = toc.length >= MIN_TOC
  const url = `${siteUrl()}/blog/${post.slug}`

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <ReadingBar />
      <Header />

      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        {/* O replace impede que um "</script>" digitado num título feche a tag antes da hora. */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleData(post, url)).replace(/</g, '\\u003c') }} />

        {/* Tela larga: o texto fica no centro e o índice, na coluna da esquerda. */}
        <article className="mx-auto max-w-3xl xl:grid xl:max-w-none xl:grid-cols-[1fr_48rem_1fr] xl:gap-x-8">
          <div className="xl:col-start-2">
            <Link href="/blog" className="fade-in font-sans text-sm text-c5 transition-colors hover:text-c1">
              ← Todos os posts
            </Link>
            <p className="fade-in stagger-1 mt-8 font-mono text-xs text-c5">
              <time dateTime={post.publishedAt ?? undefined}>{formatDate(post.publishedAt)}</time>
              {authorName(post.author) && ` · por ${authorName(post.author)}`} · <span className="whitespace-nowrap">{minutes} min de leitura</span>
            </p>
            <h1 className="fade-in stagger-2 mt-2 font-display text-6xl font-bold text-balance text-c1 max-md:text-4xl">
              {post.title}
            </h1>
            <p className="fade-in stagger-3 mt-4 font-sans text-lg leading-relaxed text-c5">{post.excerpt}</p>
            <Share title={post.title} url={url} className="fade-in stagger-3 mt-6" />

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

            {takeaways.length > 0 && (
              <section aria-labelledby="em-resumo" className="fade-in stagger-5 mt-8 rounded-2xl border border-b4 bg-b2 p-6 font-sans max-md:p-5">
                <h2 id="em-resumo" className="flex items-center gap-3 text-xs tracking-widest text-c5 uppercase">
                  <span className="size-2 rounded-full bg-P4" aria-hidden="true" />
                  Em resumo
                </h2>
                <ul className="mt-4 flex flex-col gap-3 leading-relaxed text-c1">
                  {takeaways.map((line) => (
                    <li key={line} className="border-l-2 border-P1 pl-4">
                      {line}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {hasToc && (
              <details className="group fade-in stagger-5 mt-6 rounded-xl border border-b4 bg-b2 font-sans xl:hidden">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-5 text-sm font-medium text-c1 [&::-webkit-details-marker]:hidden">
                  Neste texto
                  <span className="text-c5 transition-transform group-open:rotate-180" aria-hidden="true">
                    ▾
                  </span>
                </summary>
                <ol className="border-t border-b4 px-5 py-2 text-sm">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="block py-2.5 text-c5 transition-colors hover:text-c1">
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            )}
          </div>

          {hasToc && (
            <aside className="mt-10 max-xl:hidden xl:col-start-1">
              <div className="sticky top-10 ml-auto max-h-[calc(100dvh-5rem)] max-w-60 overflow-y-auto">
                <p className="mb-3 font-sans text-xs tracking-widest text-c5 uppercase">Neste texto</p>
                <SectionNav items={toc} variant="side" label="Neste texto" />
              </div>
            </aside>
          )}

          <div className="xl:col-start-2">
            {/* Converte o conteúdo do editor do painel (formato Lexical) em HTML. */}
            <div id="texto">
              <RichText data={body} converters={converters} className="fade-in stagger-5 prose prose-lg prose-crise mt-10 max-w-none font-sans" />
            </div>

            {sources && (
              <details className="group mt-10 rounded-xl border border-b4 bg-b2 font-sans">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-5 text-sm font-medium text-c1 [&::-webkit-details-marker]:hidden">
                  Fontes
                  <span className="text-c5 transition-transform group-open:rotate-180" aria-hidden="true">
                    ▾
                  </span>
                </summary>
                <RichText data={sources} className="prose prose-sm prose-crise max-w-none border-t border-b4 px-5 py-2 break-words" />
              </details>
            )}

            <div className="mt-10 border-t border-b3 pt-8">
              <p className="mb-3 font-sans text-xs tracking-widest text-c5 uppercase">Gostou? Manda no grupo</p>
              <Share title={post.title} url={url} />
            </div>

            <PostTopics post={post} className="mt-8" />
          </div>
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
