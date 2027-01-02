import {useAuth} from '../context/AuthContext'
import {useMessages} from '../hooks/useMessages'
import {useRef, useEffect} from 'react'
import {supabase} from '../lib/supabase'
import MessageBubble from './MessageBubble'
import MessageInput from './MessageInput'
import Avatar from './Avatar'
import {useTyping} from '../hooks/useTyping'

interface Props {
  conversationId: string
  title: string
  avatarUrl?: string | null
  isOnline: boolean
  onRead: () => void
  onClose: () => void
}

export default function ChatWindow({
  conversationId, 
  title, 
  avatarUrl, 
  isOnline, 
  onRead, 
  onClose
} : Props) {
  const {user} = useAuth()
  const{messages} = useMessages(conversationId)
  const bottomRef = useRef<HTMLDivElement>(null)
  const {isOtherTyping, sendTyping} = useTyping(conversationId)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({behavior: 'smooth', block: 'nearest'})
  },[messages])

  useEffect(() => {
    if (messages.length === 0) return
    supabase
      .rpc('mark_conversation_read', {conv_id: conversationId})
      .then(() => onRead())
  }, [messages.length, conversationId, onRead])

  const sendMessage = async (content: string) => {
    const {error} = await supabase
      .from('messages')
      .insert({conversation_id: conversationId, content})
    if (error) console.error(error)
  }

  return (
    <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto]">
      <div className="p-4 bg-gray-100 border-b flex items-center gap-3">
        <Avatar name={title} avatarUrl={avatarUrl} isOnline={isOnline} size="sm"/>
        <div className="flex-1 min-w-0">
          <div className="font-semibold leading-tight truncate">{title}</div>
          <div className="text-xs text-gray-500">
            {isOtherTyping ? (
              <span className="text-green-600">typing...</span>
            ) : isOnline ? (
              'online'
            ) : (
              'offline'
            )}
          </div>
        </div>  
        <button onClick={onClose} className="text-sm text-gray-600 underline font-normal">
          ← Back
        </button>
      </div>
      <div className="overflow-y-auto p-4 space-y-2 bg-green-50">
        {messages.map((m)=> (
          <MessageBubble key={m.id} message={m} isOwn={m.sender_id === user?.id} /> 
        ))}
        <div ref={bottomRef} />
      </div>
      <MessageInput onSend={sendMessage} onTyping={sendTyping} />
    </div>
  )
}