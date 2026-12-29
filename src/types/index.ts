export interface Profile {
  id: string
  username: string
  avartar_url: string | null
  created_at: string
}

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  created_at: string 
}

export interface ChatPreview {
  conversation_id: string
  other_user_id: string
  username: string
  avatar_url: string | null
  last_messsage: string | null
  last_message_at: string | null
  last_sender_id: string | null
  unread_count: number
}

