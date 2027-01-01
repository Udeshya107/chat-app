import type { ChatPreview, Profile } from '../types'
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { formatChatTime } from '../lib/formatTime'
import Avatar from './Avatar'

interface Props {
  chats: ChatPreview[]
  loading: boolean
  selectedConversationId: string | null
  onSelectChat: (chat: ChatPreview) => void
  onNewChat: (profile: Profile) => void
  onlineIds: Set<string>
}

export default function Sidebar({
  chats,
  loading,
  selectedConversationId,
  onSelectChat,
  onNewChat,
  onlineIds
}: Props) {

  const { user, signOut } = useAuth()
  const [showNew, setShowNew] = useState(false)
  const [users, setUsers] = useState<Profile[]>([])

  useEffect(() => {
    if (!showNew || !user) return
    supabase
      .from('profiles')
      .select('*')
      .neq('id', user.id)
      .order('username')
      .then(({ data, error }) => {
        if (error) console.error(error)
        else setUsers(data ?? [])
      })
  }, [showNew, user])

  return (
    <div className="grid h-full grid-rows-[auto_minmax(0,1fr)]">
      <div className="p-4 bg-gray-100 border-b flex items-center justify-between">
        <span className="font-semibold">
          {showNew ? 'New chat' : 'Chats'}
        </span>
        <div className="flex gap-3 text-sm">
          <button onClick={() => setShowNew(!showNew)} className="text-green-700 underline">
            {showNew ? 'Back' : 'New chat'}
          </button>
          <button onClick={signOut} className="text-gray-600 underline">
            Log out
          </button>
        </div>
      </div>

      <div className="overflow-y-auto">
        {showNew ? (
          <>
            {users.map((u) => (
              <button
                key={u.id}
                onClick={() => {
                  onNewChat(u)
                  setShowNew(false)
                }}
                className="w-full text-left px-4 py-3 border-b hover:bg-gray-50 flex items-center gap-3"
              >
                <Avatar
                  name={u.username}
                  avatarUrl={u.avatar_url}
                  isOnline={onlineIds.has(u.id)}
                  size="sm"
                />
                {u.username}
              </button>
            ))}
            {users.length === 0 && (
              <p className="p-4 text-sm text-gray-500">No other users yet.</p>
            )}
          </>
        ) : loading ? (
          <p className="p-4 text-sm text-gray-500">
            Loading chats...
          </p>
        ) : chats.length === 0 ? (
          <p className="p-4 text-sm text-gray-500">
            No chats yet. Click "New chat" to start one.
          </p>
        ) : (
          chats.map((chat) => {
            const unread = chat.unread_count > 0
            const prefix = chat.last_sender_id === user?.id ? 'You: ' : ''
            return (
              <button
                key={chat.conversation_id}
                onClick={() => onSelectChat(chat)}
                className={`w-full text-left px-4 py-3 border-b hover:bg-gray-50 flex items-center gap-3 ${selectedConversationId === chat.conversation_id ? 'bg-gray-100' : ''
                  }`}
              >
                <Avatar
                  name={chat.username}
                  avatarUrl={chat.avatar_url}
                  isOnline={onlineIds.has(chat.other_user_id)}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`truncate ${unread ? 'font-bold' : 'font-medium'}`}>
                      {chat.username}
                    </span>
                    {chat.last_message_at && (
                      <span className={`text-xs shrink-0 ${unread ? 'text-green-600' : 'text-gray-500'}`}>
                        {formatChatTime(chat.last_message_at)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <span className={`text-sm truncate ${unread ? 'text-gray-900' : 'text-gray-500'}`}>
                      {chat.last_message ? prefix + chat.last_message : 'No messages yet'}
                    </span>
                    {unread && (
                      <span className="bg-green-600 text-white text-xs rounded-full min-w-5 h-5 px-1.5 flex items-center justify-center shrink-0">
                        {chat.unread_count}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            )
          })
        )}
      </div>
    </div>
  )

}