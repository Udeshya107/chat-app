import {useState, useEffect} from 'react'
import type {Message} from '../types'
import { supabase } from '../lib/supabase'

export function useMessages(conversationId: string | null) {
  const [messages, setMessages] = useState<Message[]>([])

  useEffect(() => {
    if(!conversationId) {
      return
    }
    let active = true

    supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', {ascending: true})
      .then(({data, error}) => {
        if(!active) return
        if (error) console.error(error)
        else setMessages(data ?? [])
      })

    const channel = supabase
      .channel(`messagse:${conversationId}`)
      .on(
        `postgres_changes`,
        {
          event:'INSERT',
          schema:'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newMessage = payload.new as Message
          setMessages((prev) => 
            prev.some((m) => m.id === newMessage.id) ? prev : [...prev, newMessage]
          )
        }
      )
      .subscribe()

      return() => {
        active = false
        supabase.removeChannel(channel)
      }
  },[conversationId])

  return {messages : conversationId ? messages : [] }
}