import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { asMedia, authorName, formatDate } from '@/lib/payload'
import type { Post } from '@/payload-types'

type Props = {
  post: Post
  // Posição na lista: controla o atraso da animação de entrada (fade-in em cascata).
  index?: number
  // Nível do título: h2 na lista do blog, h3 dentro de uma seção que já tem h2.
  headingLevel?: 'h2' | 'h3'
}

// Card de post usado em três lugares: /blog, a home ("Últimos do blog")
// e o fim de cada post ("Posts relacionados"). Mudou aqui, muda em todos.
export default function PostCard({ post, index = 0, headingLevel: Heading = 'h2' }: Props) {
  const cover = asMedia(post.coverImage)
  const coverSrc = cover?.sizes?.card?.url ?? cover?.url
  const author = authorName(post.author)

  return (
    <li className="fade-in" style={{ '--stagger': Math.min(index + 3, 8) } as CSSProperties}>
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
          <span className="flex items-center gap-2 font-mono text-xs text-c5">
            <span className="rounded bg-b3 px-1.5 py-0.5 font-sans text-[10px] font-bold tracking-wider text-c1 uppercase">
              {post.category === 'wec' ? 'WEC' : 'F1'}
            </span>
            {formatDate(post.publishedAt)}
            {author && ` · ${author}`}
          </span>
          <Heading className="font-display text-3xl font-semibold text-c1">{post.title}</Heading>
          <p className="flex-1 font-sans text-sm leading-relaxed text-c5">{post.excerpt}</p>
          <span className="font-sans text-sm font-medium text-c1 transition-colors group-hover:text-P4">
            Ler →
          </span>
        </div>
      </Link>
    </li>
  )
}
