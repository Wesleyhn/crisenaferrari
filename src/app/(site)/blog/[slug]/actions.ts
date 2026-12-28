'use server'

import { removeOwnComment, reportComment, saveComment, type CommentResult } from '@/lib/comments/save'
import { ensureFan, getAuthUser } from '@/lib/fans'
import { payload } from '@/lib/payload'
import { saveVote, type VoteResult } from '@/lib/poll/db'
import { saveReaction, type ReactionResult } from '@/lib/reactions/db'

// Quem é o torcedor vem da SESSÃO. Os parâmetros podem ser qualquer coisa: src/lib/comments, src/lib/reactions e src/lib/poll conferem.
const LOGGED_OUT = { error: 'Sua sessão terminou. Entre de novo para continuar.' }

export async function postComment(post: unknown, parent: unknown, text: unknown): Promise<CommentResult> {
  const user = await getAuthUser()
  if (!user) return LOGGED_OUT
  return saveComment(await payload(), await ensureFan(user), { post, parent, text })
}

export async function deleteComment(id: unknown): Promise<CommentResult> {
  const user = await getAuthUser()
  if (!user) return LOGGED_OUT
  return removeOwnComment(await payload(), await ensureFan(user), id)
}

export async function flagComment(id: unknown): Promise<CommentResult> {
  const user = await getAuthUser()
  if (!user) return LOGGED_OUT
  return reportComment(await payload(), await ensureFan(user), id)
}

export async function react(post: unknown, kind: unknown): Promise<ReactionResult & { signedOut?: boolean }> {
  const user = await getAuthUser()
  if (!user) return { signedOut: true }
  return saveReaction(await payload(), await ensureFan(user), post, kind)
}

export async function vote(post: unknown, option: unknown): Promise<VoteResult & { signedOut?: boolean }> {
  const user = await getAuthUser()
  if (!user) return { signedOut: true }
  return saveVote(await payload(), await ensureFan(user), post, option)
}
