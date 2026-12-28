import PostsSection from '@/components/PostsSection'
import { asTeam, getAllDrivers } from '@/lib/f1/queries'
import { driversOf, teamOf } from '@/lib/my-home'
import { getPostsForDrivers } from '@/lib/payload'
import type { Fan } from '@/payload-types'

// Posts sobre os pilotos da pessoa e os da equipe dela. Sem nenhum, os mais recentes do blog.
export default async function ForYou({ fan }: { fan: Fan }) {
  const team = teamOf(fan)
  const teammates = team ? (await getAllDrivers()).filter((d) => asTeam(d.team)?.id === team.id) : []
  const ids = [...new Set([...driversOf(fan), ...teammates].map((d) => d.id))]
  const { posts, matched } = await getPostsForDrivers(ids)
  return (
    <PostsSection
      eyebrow={matched ? 'Seus pilotos em primeiro' : 'Direto do box'}
      title={matched ? 'Para você' : 'Últimos do blog'}
      posts={posts}
      className="motion-safe:animate-menu-in container m-auto mb-16 px-4"
    />
  )
}
