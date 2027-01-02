import {useState} from 'react'
import type {SyntheticEvent} from 'react'

interface Props {
  onSend: (text:string) => Promise<void>
  onTyping?: () => void
}

export default function MessageInput({onSend, onTyping} : Props) {
  const [text,setText] = useState('')

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    setText('')
    await onSend(trimmed)
  }

  return(
    <form onSubmit={handleSubmit} className="flex gap-2 p-3 bg-gray-100 border-t">
      <input 
        className="flex-1 border rounded-full px-4 py-2 bg-white"
        placeholder="Type a message"
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          onTyping?.()
        }}
      />
      <button 
        type="submit"
        className="bg-green-600 text-white rounded-full px-5 py-2 hover:bg-green-700"
      >
        Send
      </button>
    </form>
  )
}