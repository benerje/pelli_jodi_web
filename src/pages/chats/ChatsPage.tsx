import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, MessageCircle, Send, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import {
  getConversations,
  getMessages,
  markConversationRead,
  sendMessage,
  type ChatMessage,
  type Conversation,
} from '@/services/api/messaging'
import { useSessionStore } from '@/store/sessionStore'
import { cn } from '@/lib/utils'

function timeLabel(value?: string | null): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function dateTimeLabel(value?: string | null): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const today = new Date()
  return date.toDateString() === today.toDateString()
    ? timeLabel(value)
    : date.toLocaleDateString([], { day: 'numeric', month: 'short' })
}

function conversationPhoto(conversation: Conversation): string | null {
  const profile = conversation.profile
  if (!profile) return null
  if (profile.primary_photo?.thumbnail_url || profile.primary_photo?.url) {
    return profile.primary_photo.thumbnail_url || profile.primary_photo.url || null
  }
  const first = (profile.photos ?? []).find((photo) => photo.url || photo.thumbnail_url)
  return first?.thumbnail_url || first?.url || null
}

export default function ChatsPage() {
  const qc = useQueryClient()
  const toast = useToast()
  const userId = useSessionStore((state) => state.userId)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const endRef = useRef<HTMLDivElement | null>(null)

  const conversationsQuery = useQuery({
    queryKey: ['conversations'],
    queryFn: getConversations,
    refetchInterval: 20_000,
  })
  const conversations = conversationsQuery.data?.data ?? []
  const selected = conversations.find((item) => item.id === selectedId) ?? null

  const messagesQuery = useQuery({
    queryKey: ['messages', selectedId],
    queryFn: () => getMessages(selectedId as string),
    enabled: Boolean(selectedId),
    refetchInterval: 15_000,
  })
  const messages = [...(messagesQuery.data ?? [])].reverse()

  const send = useMutation({
    mutationFn: (body: string) => sendMessage(selectedId as string, body),
    onMutate: async (body) => {
      const key = ['messages', selectedId]
      await qc.cancelQueries({ queryKey: key })
      const previous = qc.getQueryData<ChatMessage[]>(key)
      const optimistic: ChatMessage = {
        id: `pending-${Date.now()}`,
        conversation_id: selectedId as string,
        sender_id: userId || '',
        body,
        created_at: new Date().toISOString(),
      }
      qc.setQueryData<ChatMessage[]>(key, [optimistic, ...(previous ?? [])])
      setDraft('')
      return { previous, key }
    },
    onError: (error, body, context) => {
      if (context) qc.setQueryData(context.key, context.previous)
      setDraft(body)
      toast.error((error as Error).message || 'Could not send message.')
    },
    onSuccess: (message, _body, context) => {
      if (context) {
        qc.setQueryData<ChatMessage[]>(context.key, (current) => {
          const existing = current ?? []
          if (existing.some((item) => item.id === message.id)) return existing
          const withoutPending = existing.filter((item) => !item.id.startsWith('pending-'))
          return [message, ...withoutPending]
        })
      }
      qc.invalidateQueries({ queryKey: ['conversations'] })
    },
  })

  const selectConversation = (conversation: Conversation) => {
    setSelectedId(conversation.id)
    setDraft('')
    if (conversation.unread_count > 0) {
      markConversationRead(conversation.id)
        .then(() => qc.invalidateQueries({ queryKey: ['conversations'] }))
        .catch(() => {})
    }
  }

  useEffect(() => {
    if (selectedId) endRef.current?.scrollIntoView({ block: 'end' })
  }, [selectedId, messages.length])

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">Chats</h1>
        <p className="mt-1 text-muted-foreground">Your conversations with accepted matches</p>
      </div>

      <div className="grid min-h-[520px] overflow-hidden rounded-3xl border border-border/60 bg-white shadow-sm lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className={cn('border-border/60 lg:block lg:border-r', selectedId && 'hidden')}>
          {conversationsQuery.isLoading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Skeleton className="h-11 w-11 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : conversationsQuery.isError ? (
            <div className="p-8 text-center">
              <p className="text-sm text-muted-foreground">Could not load conversations.</p>
              <Button className="mt-4" size="sm" variant="outline" onClick={() => conversationsQuery.refetch()}>
                Retry
              </Button>
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-10 text-center">
              <MessageCircle className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="mt-3 text-sm text-muted-foreground">No conversations yet. Accept an interest to start chatting.</p>
            </div>
          ) : (
            <ul className="divide-y divide-border/50">
              {conversations.map((conversation) => {
                const photo = conversationPhoto(conversation)
                const name = conversation.profile?.full_name || 'Member'
                return (
                  <li key={conversation.id}>
                    <button
                      type="button"
                      onClick={() => selectConversation(conversation)}
                      className={cn(
                        'flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-muted/50',
                        selectedId === conversation.id && 'bg-secondary/60'
                      )}
                    >
                      {photo ? (
                        <img src={photo} alt={name} className="h-11 w-11 shrink-0 rounded-full object-cover object-top" />
                      ) : (
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                          <User className="h-5 w-5" />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-semibold text-foreground">{name}</span>
                          <span className="shrink-0 text-[11px] text-muted-foreground">
                            {dateTimeLabel(conversation.last_message?.created_at)}
                          </span>
                        </span>
                        <span className="mt-0.5 flex items-center justify-between gap-2">
                          <span className="truncate text-xs text-muted-foreground">
                            {conversation.last_message?.body || 'Say hello'}
                          </span>
                          {conversation.unread_count > 0 ? (
                            <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-white">
                              {conversation.unread_count}
                            </span>
                          ) : null}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className={cn('flex min-h-[520px] flex-col', !selectedId && 'hidden lg:flex')}>
          {!selected ? (
            <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
              <MessageCircle className="h-12 w-12 text-muted-foreground" />
              <p className="mt-3 text-sm text-muted-foreground">
                {conversations.length === 0
                  ? 'Accept an interest to start chatting.'
                  : 'Select a conversation to view messages.'}
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3">
                <button
                  type="button"
                  aria-label="Back to conversations"
                  className="rounded-full p-1.5 text-muted-foreground hover:bg-muted lg:hidden"
                  onClick={() => setSelectedId(null)}
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                {selected.profile?.id ? (
                  <Link to={`/profiles/${selected.profile.id}`} className="flex min-w-0 items-center gap-3 hover:opacity-80">
                    <span className="truncate font-serif text-lg font-bold text-foreground">
                      {selected.profile?.full_name || 'Member'}
                    </span>
                  </Link>
                ) : (
                  <span className="truncate font-serif text-lg font-bold text-foreground">
                    {selected.profile?.full_name || 'Member'}
                  </span>
                )}
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-[#FBF8FC] p-4">
                {messagesQuery.isLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-12 w-2/3 rounded-2xl" />
                    <Skeleton className="ml-auto h-12 w-1/2 rounded-2xl" />
                  </div>
                ) : messagesQuery.isError ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">Could not load messages.</p>
                ) : messages.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    No messages yet. Send a message to start the conversation.
                  </p>
                ) : (
                  messages.map((message) => {
                    const own = message.sender_id === userId
                    return (
                      <div key={message.id} className={cn('flex', own ? 'justify-end' : 'justify-start')}>
                        <div
                          className={cn(
                            'max-w-[80%] rounded-2xl px-3.5 py-2 text-sm shadow-sm',
                            own ? 'bg-primary text-white' : 'border border-border/60 bg-white text-foreground'
                          )}
                        >
                          <p className="whitespace-pre-wrap break-words">{message.body}</p>
                          <p className={cn('mt-1 text-[10px]', own ? 'text-white/70' : 'text-muted-foreground')}>
                            {timeLabel(message.created_at)}
                          </p>
                        </div>
                      </div>
                    )
                  })
                )}
                <div ref={endRef} />
              </div>

              <form
                className="flex items-center gap-2 border-t border-border/60 p-3"
                onSubmit={(event) => {
                  event.preventDefault()
                  const body = draft.trim()
                  if (!body || send.isPending || !selected) return
                  send.mutate(body)
                }}
              >
                <input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Type a message..."
                  aria-label="Message"
                  className="h-11 flex-1 rounded-xl border border-border bg-background px-3.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                <Button type="submit" size="icon" disabled={!draft.trim() || send.isPending} aria-label="Send message">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
