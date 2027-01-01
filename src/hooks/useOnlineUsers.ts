import {useAuth} from '../context/AuthContext'
import {useState, useEffect} from 'react'
import {supabase} from '../lib/supabase'

export function useOnlineUsers() {
  const{user} = useAuth()
  const [onlineIds, setOnlineIds] = useState<Set<string>>(new Set())

  useEffect (() => {
    if (!user) return
    const channel =supabase.channel('online-users', {
      config: {presence: {key: user.id}},
    })
    channel.on('presence', {event: 'sync'}, () => {
      setOnlineIds(new Set(Object.keys(channel.presenceState())))
    })
    .subscribe(async (status) => {
      if(status === 'SUBSCRIBED') {
        await channel.track({online_at: new Date().toISOString()})
      }
    })
    return () => {
      supabase.removeChannel(channel)
    }
  }, [user])
  return onlineIds
}