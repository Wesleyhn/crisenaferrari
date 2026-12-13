import Link from 'next/link'
import { useId } from 'react'
import PostCard from '@/components/PostCard'
import type { Post } from '@/payload-types'

type Props = {
  title: string
  eyebrow: string
  posts: Post[]
  className?: string
}

// Seção com título e grade de cards. Usada na home ("Últimos do blog")
// e no fim de cada post ("Posts relacionados"). Sem posts, não aparece.
export default function PostsSection({ title, eyebrow, posts, className = '' }: Props) {
  const headingId = useId() // id único para ligar a seção ao título (acessibilidade)
  if (posts.length === 0) return null

  return (
    <section className={className} aria-labelledby={headingId}>
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <span className="flex items-center gap-3 font-sans text-xs tracking-widest text-c5 uppercase">
            <span className="size-2 rounded-full bg-P4" aria-hidden="true" />
            {eyebrow}
          </span>
          <h2 id={headingId} className="mt-2 font-display text-5xl font-bold text-c1 max-md:text-4xl">
            {title}
          </h2>
        </div>
        <Link
          href="/blog"
          className="shrink-0 font-sans text-sm text-c5 transition-colors hover:text-c1"
        >
          Ver todos →
        </Link>
      </div>
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post, i) => (
          <PostCard key={post.id} post={post} index={i} headingLevel="h3" />
        ))}
      </ul>
    </section>
  )
}
