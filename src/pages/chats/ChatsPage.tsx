import { MessageCircle } from 'lucide-react'

export default function ChatsPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">Chats</h1>
      <p className="mt-1 text-muted-foreground">Your conversations will appear here.</p>
      <div className="mt-8 rounded-3xl border border-border/60 bg-white p-12 text-center">
        <MessageCircle className="mx-auto h-10 w-10 text-muted-foreground" />
        <p className="mt-3 text-muted-foreground">No conversations yet. Accept an interest to start chatting.</p>
      </div>
    </div>
  )
}
