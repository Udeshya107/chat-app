import { useState, } from 'react'
import type { Profile } from '../types'
import { supabase } from '../lib/supabase'
import Sidebar from '../components/Sidebar'
import ChatWindow from '../components/ChatWindow'

export default function Chat() {

  const [selectedUser, setSelectedUser] = useState<Profile | null>(null)
  const [conversationId, setConversationId] = useState<string | null>(null)

  const handleSelect = async (profile: Profile) => {
    setSelectedUser(profile)
    setConversationId(null)

    const { data, error } = await supabase.rpc('get_or_create_dm', {
      other_user: profile.id,
    })

    if (error) {
      console.error(error)
      return
    }
    setConversationId(data)
  }

  return (
    <div className="flex h-screen">
      <aside className="w-80 border-r bg-white">
        <Sidebar selectedId={selectedUser?.id ?? null} onSelect={handleSelect} />
      </aside>

      <main className="flex-1 bg-white">
        {selectedUser && conversationId ? (
          <ChatWindow
            key={conversationId}
            conversationId={conversationId}
            otherUser={selectedUser}
          />
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500">
            Select a user to start chatting
          </div>
        )}
      </main>
    </div>
  )
}