import { useNavigate, useParams } from 'react-router-dom'
import type { ChatPreview, Profile} from '../types'
import { supabase } from '../lib/supabase'
import Sidebar from '../components/Sidebar'
import ChatWindow from '../components/ChatWindow'
import {useChats} from '../hooks/useChats'


export default function Chat() {
  const {conversationId} = useParams()
  const navigate = useNavigate()
  const {chats, loading, refresh} = useChats()

  const selectedChat = chats.find((c) => c.conversation_id === conversationId)

  const handleSelectChat = (chat: ChatPreview) => {
    navigate(`/chat/${chat.conversation_id}`)
  }

  const handleNewChat = async (profile: Profile) => {
    const { data, error } = await supabase.rpc('get_or_create_dm', {
      other_user: profile.id,
    })

    if (error) {
      console.error(error)
      return
    }
    await refresh()
    navigate(`/chat/${data}`)
  }

  return (
    <div className="flex h-screen">
      <aside className="w-80 border-r bg-white">
        <Sidebar 
          chats= {chats}
          loading={loading}
          selectedConversationId={conversationId ?? null}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
        />
      </aside>

      <main className="flex-1 bg-white">
        {selectedChat ? (
          <ChatWindow 
            key={selectedChat.conversation_id}
            conversationId={selectedChat.conversation_id}
            title={selectedChat.username}
            onRead={refresh}
            onClose={() => navigate(`/chat`)}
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