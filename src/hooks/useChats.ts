import { useAuth } from "../context/AuthContext";
import {useState, useCallback, useEffect} from 'react'
import type {ChatPreview} from '../types'
import {supabase} from '../lib/supabase'

export function useChats() {
  const {user} = useAuth()
  const [chats, setChats] = useState<ChatPreview[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const {data, error} = await supabase.rpc('get_my_chats')
    if (error) {
      console.error(error)
    }else {
      const list = (data ?? []) as ChatPreview[]
      setChats(list.map((c) => ({...c, unread_count: Number(c.unread_count)})))
    }
    setLoading(false)
  }, []) 

  useEffect(() => {
    if(!user) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh()

    const channel = supabase
      .channel('chat-list')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table:'messages'},
        () => refresh()       
      )
      .subscribe()

      return () => {
        supabase.removeChannel(channel)
      }
  },[user, refresh])
  return {chats, loading, refresh}
}