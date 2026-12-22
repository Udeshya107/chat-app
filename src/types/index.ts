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