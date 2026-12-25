import {useAuth} from '../context/AuthContext'
import {useMessages} from '../hooks/useMessages'
import type {Profile} from '../types'
import {useRef, useEffect} from 'react'
import {supabase} from '../lib/supabase'
import MessageBubble from './MessageBubble'
import MessageInput from './MessageInput'

interface Props {
  conversationId: string
  otherUser: Profile
}

export default function ChatWindow({conversationId, otherUser} : Props) {
  const {user} = useAuth()
  const{messages} = useMessages(conversationId)

  const bottomRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    bottomRef.current?.scrollIntoView({behavior: 'smooth'})
  },[messages])

  const sendMessage = async (content: string) => {
    const {error} = await supabase
      .from('messages')
      .insert({conversation_id: conversationId, content})
    if (error) console.error(error)
  }

  return (
    <div className="flex-col h-full">
      <div className="p-4 bg-gray-100 border-b fonr-semibold">
        {otherUser.username}
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-green-50">
        {messages.map((m)=> (
          <MessageBubble key={m.id} message={m} isOwn={m.sender_id === user?.id} /> 
        ))}
        <div ref={bottomRef} />
      </div>
      <MessageInput onSend={sendMessage} />
    </div>
  )
}