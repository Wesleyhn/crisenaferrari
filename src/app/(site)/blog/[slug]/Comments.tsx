'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import type { CommentsResponse } from '@/app/api/comentarios/route'
import HelmetAvatar from '@/components/HelmetAvatar'
import PrimaOraBadge from '@/components/PrimaOraBadge'
import type { CommentView } from '@/lib/comments/queries'
import type { CommentResult } from '@/lib/comments/save'
import { COMMENT_MAX } from '@/lib/comments/text'
import { deleteComment, flagComment, postComment } from './actions'

const linkClass = 'text-c5 underline transition-colors hover:text-c1 disabled:opacity-40'
const FAILED = { error: 'Não deu certo. Confira a internet e tente de novo.' }

type Me = NonNullable<CommentsResponse['me']>

const relative = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })
function timeAgo(iso: string) {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000)
  if (minutes < 1) return 'agora'
  if (minutes < 60) return relative.format(-minutes, 'minute')
  if (minutes < 60 * 24) return relative.format(-Math.round(minutes / 60), 'hour')
  if (minutes < 60 * 24 * 7) return relative.format(-Math.round(minutes / 60 / 24), 'day')
  return new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Comentários do post. O texto é mostrado como texto puro (o React escapa tudo),
// então código ou HTML colado num comentário nunca roda na página de ninguém.
export default function Comments({ postId, slug }: { postId: number; slug: string }) {
  const [data, setData] = useState<CommentsResponse | null>(null)
  const [failed, setFailed] = useState(false)
  const [replyTo, setReplyTo] = useState<number | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/comentarios?post=${postId}`, { cache: 'no-store' })
      if (!res.ok) throw new Error(String(res.status))
      const next = (await res.json()) as CommentsResponse
      setData(next)
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }, [postId])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- só muda o estado depois da resposta
    void load()
  }, [load])

  const me = data?.me?.nickname && !data.me.blocked ? data.me : null // null = não pode comentar
  const itemProps = { canAct: Boolean(me), onReply: setReplyTo, reload: load }

  return (
    <section id="comentarios" aria-labelledby="titulo-comentarios" className="mx-auto mt-16 max-w-3xl scroll-mt-24 border-t border-b3 pt-10 font-sans">
      <h2 id="titulo-comentarios" className="mb-6 font-display text-4xl font-semibold text-c1 max-md:text-3xl">
        Comentários{data && data.count > 0 && <span className="text-c5"> ({data.count})</span>}
      </h2>

      {failed && (
        <p role="alert" className="mb-6 text-sm text-c5">
          Não deu para carregar os comentários.{' '}
          <button type="button" onClick={load} className={linkClass}>
            Tentar de novo
          </button>
        </p>
      )}
      {/* Molde no formato do campo: quando a resposta chega, nada pula. */}
      {!data && !failed && (
        <div role="status" className="flex gap-3">
          <span className="sr-only">Carregando os comentários</span>
          <span className="size-10 shrink-0 rounded-full bg-b3 motion-safe:animate-pulse" />
          <span className="h-32 flex-1 rounded-2xl bg-b3 motion-safe:animate-pulse" />
        </div>
      )}

      {data && (
        <>
          {me ? (
            <CommentForm postId={postId} parent={null} me={me} onSent={load} />
          ) : (
            <Invite me={data.me} slug={slug} />
          )}

          {data.list.length === 0 ? (
            <p className="mt-8 text-c5">Ninguém comentou ainda. Puxe a resenha!</p>
          ) : (
            <ul className="mt-10 flex flex-col gap-8">
              {data.list.map((thread) => (
                <li key={thread.id}>
                  <Item comment={thread} {...itemProps} />
                  {(thread.replies.length > 0 || replyTo === thread.id) && (
                    <div className="mt-5 ml-5 flex flex-col gap-5 border-l border-b4 pl-5 max-md:ml-2 max-md:pl-4">
                      {thread.replies.map((reply) => (
                        <Item key={reply.id} comment={reply} thread={thread.id} {...itemProps} />
                      ))}
                      {replyTo === thread.id && me && (
                        <CommentForm
                          postId={postId}
                          parent={thread.id}
                          me={me}
                          autoFocus
                          onCancel={() => setReplyTo(null)}
                          onSent={async () => {
                            await load()
                            setReplyTo(null)
                          }}
                        />
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}

// Quem ainda não pode comentar: o que falta fazer.
function Invite({ me, slug }: { me: CommentsResponse['me']; slug: string }) {
  const box = 'rounded-2xl border border-b4 bg-b2 p-6 text-c5 max-md:p-4'
  if (me?.blocked) return <p className={box}>Sua conta está bloqueada e não pode comentar. Fale com os ADMs.</p>
  if (me)
    return (
      <div className={box}>
        <p className="mb-4">Falta só o seu nickname: é o nome que aparece nos comentários.</p>
        <Link href="/conta#nickname" prefetch={false} className="inline-flex h-12 items-center rounded-xl bg-P4 px-6 font-medium text-c1">
          Escolher nickname
        </Link>
      </div>
    )
  return (
    <div className={box}>
      <p className="mb-4">Entre com a sua conta de torcedor para comentar. É grátis.</p>
      <div className="flex flex-wrap gap-3">
        <Link href={`/entrar?modo=criar&next=/blog/${slug}`} className="flex h-12 items-center rounded-xl bg-P4 px-6 font-medium text-c1">
          Criar conta
        </Link>
        <Link href={`/entrar?next=/blog/${slug}`} className="flex h-12 items-center rounded-xl border border-b4 px-6 text-c1 transition-colors hover:border-c5">
          Já tenho conta
        </Link>
      </div>
    </div>
  )
}

// Tem o formato de um comentário pronto: a pessoa já vê como vai aparecer.
function CommentForm({
  postId,
  parent,
  me,
  autoFocus,
  onSent,
  onCancel,
}: {
  postId: number
  parent: number | null
  me: Me
  autoFocus?: boolean
  onSent: () => Promise<void>
  onCancel?: () => void
}) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const id = `comentario-${parent ?? 'novo'}`

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setPending(true)
    const result = await postComment(postId, parent, text).catch(() => FAILED)
    setError(result.error ?? '')
    if (!result.error) {
      setText('') // com erro, o texto fica: ninguém perde o que escreveu
      await onSent()
    }
    setPending(false)
  }

  return (
    <form onSubmit={submit} className="flex gap-3">
      <HelmetAvatar avatar={me.avatar} className="size-10 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="rounded-2xl border border-b4 bg-b2 transition-colors focus-within:border-c5">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 px-4 pt-3 text-sm text-c5">
            <span className="font-medium break-all text-c1">@{me.nickname}</span>
            <PrimaOraBadge number={me.founder} short />
            {!me.avatar && !text && (
              <Link href="/conta#capacete" prefetch={false} className={linkClass}>
                Escolher capacete
              </Link>
            )}
          </p>
          <label htmlFor={id} className="sr-only">
            {parent ? 'Sua resposta' : 'Seu comentário'}
          </label>
          {/* field-sizing: o campo cresce com o texto. Navegador antigo ignora e mostra a barra de rolagem. */}
          <textarea
            id={id}
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
            autoFocus={autoFocus}
            maxLength={COMMENT_MAX}
            rows={2}
            placeholder={parent ? 'Escreva sua resposta' : 'Puxe a resenha'}
            className="field-sizing-content block max-h-80 min-h-18 w-full resize-none bg-transparent px-4 py-2 text-base text-c1 placeholder:text-c5 focus:outline-none"
          />
          <div className="flex items-center justify-end gap-x-4 px-3 pb-3 text-sm">
            {text.length > COMMENT_MAX - 200 && (
              <span className="mr-auto pl-1 font-mono text-xs text-c5">
                {text.length}/{COMMENT_MAX}
              </span>
            )}
            {onCancel && (
              <button type="button" onClick={onCancel} className={`${linkClass} h-11 px-1`}>
                Cancelar
              </button>
            )}
            <button type="submit" disabled={pending || !text.trim()} className="h-11 rounded-xl bg-P4 px-6 font-medium text-c1 transition-opacity disabled:opacity-40">
              {pending ? 'Enviando…' : parent ? 'Responder' : 'Comentar'}
            </button>
          </div>
        </div>
        <p aria-live="polite" className="mt-2 text-sm text-P4 empty:hidden">
          {error}
        </p>
      </div>
    </form>
  )
}

function Item({
  comment,
  thread,
  canAct,
  onReply,
  reload,
}: {
  comment: CommentView
  thread?: number // quando é uma resposta: a conversa onde ela está
  canAct: boolean
  onReply: (thread: number) => void
  reload: () => Promise<void>
}) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const c = comment.content
  if (!c) return <p className="text-sm text-c5 italic">Comentário removido.</p>

  const run = async (action: () => Promise<CommentResult>, question: string) => {
    if (!window.confirm(question)) return
    setPending(true)
    const result = await action().catch(() => FAILED)
    setError(result.error ?? '')
    if (!result.error) await reload()
    setPending(false)
  }

  return (
    <article className="flex gap-3">
      <HelmetAvatar avatar={c.avatar} className="size-10 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-c5">
          {c.profile ? (
            <Link href={c.profile} prefetch={false} className="font-medium text-c1 hover:underline">
              {c.nickname}
            </Link>
          ) : (
            <span className="font-medium text-c1">{c.nickname}</span>
          )}
          {c.mine && ' (você)'} <PrimaOraBadge number={c.founder} short /> · <time dateTime={comment.createdAt}>{timeAgo(comment.createdAt)}</time>
        </p>
        <p className="mt-1 leading-relaxed whitespace-pre-line text-c1 [overflow-wrap:anywhere]">{c.body}</p>
        <div className="mt-2 flex flex-wrap gap-4 text-sm empty:hidden">
          {canAct && (
            <button type="button" onClick={() => onReply(thread ?? comment.id)} className={linkClass}>
              Responder
            </button>
          )}
          {c.mine && (
            <button type="button" disabled={pending} onClick={() => run(() => deleteComment(comment.id), 'Apagar este comentário? Não dá para desfazer.')} className={linkClass}>
              Apagar
            </button>
          )}
          {canAct && !c.mine &&
            (c.reported ? (
              <span className="text-c5">Denunciado</span>
            ) : (
              <button type="button" disabled={pending} onClick={() => run(() => flagComment(comment.id), 'Denunciar este comentário para os ADMs?')} className={linkClass}>
                Denunciar
              </button>
            ))}
        </div>
        {error && (
          <p role="alert" className="mt-2 text-sm text-P4">
            {error}
          </p>
        )}
      </div>
    </article>
  )
}
