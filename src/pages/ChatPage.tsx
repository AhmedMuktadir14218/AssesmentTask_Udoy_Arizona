import { ChatWindow } from '../components/chat/ChatWindow'
import { useChat } from '../hooks/useChat'

export function ChatPage() {
  const chat = useChat()

  return (
    <div className="container chat-page">
      <ChatWindow chat={chat} />
    </div>
  )
}
