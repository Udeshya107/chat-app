import {useAuth} from '../context/AuthContext'
import {useMessages} from '../hooks/useMessages'
import {useRef, useEffect} from 'react'
import {supabase} from '../lib/supabase'
import MessageBubble from './MessageBubble'
import MessageInput from './MessageInput'

interface Props {
  conversationId: string
  title: string
  onRead: () => void
  onClose: () => void
}

export default function ChatWindow({conversationId, title, onRead, onClose} : Props) {
  const {user} = useAuth()
  const{messages} = useMessages(conversationId)
  const bottomRef = useRef<HTMLDivElement>(null)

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
      <div className="p-4 bg-gray-100 border-b font-semibold flex items-center justify-between">
        <span>{title}</span>
        <button onClick={onClose} className="text-sm text-gray-600 underline font-normal">
          Close
        </button>
      </div>
      <div className="overflow-y-auto p-4 space-y-2 bg-green-50">
        {messages.map((m)=> (
          <MessageBubble key={m.id} message={m} isOwn={m.sender_id === user?.id} /> 
        ))}
        <div ref={bottomRef} />
      </div>
      <MessageInput onSend={sendMessage} />
    </div>
  )
}