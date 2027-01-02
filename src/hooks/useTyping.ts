import {useCallback, useEffect, useRef, useState} from 'react';
import type {RealtimeChannel} from '@supabase/supabase-js'
import {useAuth} from '../context/AuthContext';
import {supabase} from '../lib/supabase';

export const useTyping = (conversationId: string) => {
  const {user} = useAuth();
  const [isOtherTyping, setIsOtherTyping] = useState(false)
  const channelRef = useRef<RealtimeChannel | null>(null)
  const hideTimer = useRef<number | undefined> (undefined)
  const lastSent = useRef(0)

  useEffect(() => {
    const channel = supabase.channel(`typing: ${conversationId}`)
      channel
        .on('broadcast', {event: 'typing'}, ({payload}) => {
          if(payload.userId === user?.id) return
          setIsOtherTyping(true)
          window.clearTimeout(hideTimer.current)
          hideTimer.current = window.setTimeout(() => 
            setIsOtherTyping(false), 2000)
        })
        .subscribe()

        channelRef.current = channel

        return () => {
          window.clearTimeout(hideTimer.current)
          supabase.removeChannel(channel)
          channelRef.current = null
        }
  }, [conversationId, user?.id])

  const sendTyping = useCallback(() => {
    const now = Date.now()
    if(now - lastSent.current < 1000) return
    lastSent.current = now
    channelRef.current?.send({
      type:'broadcast',
      event:'typing',
      payload: {userId: user?.id},
    })
  }, [user?.id])
  return {isOtherTyping, sendTyping}
}
