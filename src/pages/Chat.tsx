import { useState, } from 'react'
import type { ChatPreview, Profile} from '../types'
import { supabase } from '../lib/supabase'
import Sidebar from '../components/Sidebar'
import ChatWindow from '../components/ChatWindow'
import {useChats} from '../hooks/useChats'

interface Selected{
  conversationId: string
  title: string
}

export default function Chat() {
  const {chats, loading, refresh} = useChats()
  const [selected, setSelected ] = useState<Selected | null>(null)

  const handleSelectChat = (chat: ChatPreview) => {
    setSelected({conversationId: chat.conversation_id, title: chat.username })
  }

  const handleNewChat = async (profile: Profile) => {
    const { data, error } = await supabase.rpc('get_or_create_dm', {
      other_user: profile.id,
    })

    if (error) {
      console.error(error)
      return
    }
    setSelected({conversationId: data, title: profile.username})
    refresh()
  }

  return (
    <div className="flex h-screen">
      <aside className="w-80 border-r bg-white">
        <Sidebar 
          chats= {chats}
          loading={loading}
          selectedConversationId={selected?.conversationId ?? null}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
        />
      </aside>

      <main className="flex-1 bg-white">
        {selected ? (
          <ChatWindow 
            key={selected.conversationId}
            conversationId={selected.conversationId}
            title={selected.title}
            onRead={refresh}
            onClose={() => setSelected(null)}
          />
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500">
            Select a chat to start chatting
          </div>
        )}
      </main>
    </div>
  )
}