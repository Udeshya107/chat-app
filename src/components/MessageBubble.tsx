import type {Message} from "../types";

interface Props {
  message: Message
  isOwn: boolean
}

export default function MessageBubble({message, isOwn}: Props) {
  const time = new Date(message.created_at).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div className={
        `max-w-xs md:max-w-md rounded-lg px-3 py-2 shadow-sm
        ${isOwn ? 'bg-green-200' : 'bg-white'}`
      }
      >
        <p className="break-words">{message.content}</p>
        <p className="text-xs text-gray-500 text-right mt-1">{time}</p>
      </div>
    </div>
  )
}