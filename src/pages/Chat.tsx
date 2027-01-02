import { useNavigate, useParams } from 'react-router-dom'
import type { ChatPreview, Profile} from '../types'
import { supabase } from '../lib/supabase'
import Sidebar from '../components/Sidebar'
import ChatWindow from '../components/ChatWindow'
import {useChats} from '../hooks/useChats'
import {useOnlineUsers} from '../hooks/useOnlineUsers'


export default function Chat() {
  const {conversationId} = useParams()
  const navigate = useNavigate()
  const {chats, loading, refresh} = useChats()
  const onlineIds = useOnlineUsers() 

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
    <div className="flex h-dvh w-full overflow-hidden">
      <aside className={`${selectedChat ? 'hidden md:block' : 'block'} w-full md:w-80 md:shrink-0 h-full border-r bg-white overflow-hidden`}>
        <Sidebar 
          chats= {chats}
          loading={loading}
          selectedConversationId={conversationId ?? null}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
          onlineIds={onlineIds}
        />
      </aside>

      <main className={`${selectedChat ? 'block' : 'hidden md:block'} flex-1 h-full bg-white overflow-hidden`}>
        {selectedChat ? (
          <ChatWindow 
            key={selectedChat.conversation_id}
            conversationId={selectedChat.conversation_id}
            title={selectedChat.username}
            avatarUrl={selectedChat.avatar_url}
            isOnline={onlineIds.has(selectedChat.other_user_id)}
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