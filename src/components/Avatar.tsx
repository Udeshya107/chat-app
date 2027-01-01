const COLORS = [
  'bg-red-500',
  'bg-orange-500',
  'bg-amber-500',
  'bg-green-600',
  'bg-teal-500',
  'bg-blue-500',
  'bg-indigo-500',
  'bg-purple-500',
  'bg-pink-500'
]

function colorFor(name: string) {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0
  return COLORS[Math.abs(hash) % COLORS.length]
}

interface Props {
  name: string
  avatarUrl?: string | null
  isOnline?: boolean
  size?: 'sm' | 'md'
}

export default function Avatar({name, avatarUrl, isOnline, size = 'md'}: Props) {
  const dimensions = size === 'sm' ? 'w-8 h-8 text-sm' : 'w-11 h-11 text-base'

  return (
    <div className="relative shrink-0">
      {avatarUrl ? (
        <img 
          src={avatarUrl}
          alt={name}
          className={`${dimensions} shrink-0 rounded-full object-cover`}
        />
      ) : (
        <div className={`${dimensions} ${colorFor(name)} shrink-0 rounded-full flex items-center justify-center text-white font-semibold uppercase`}>
          {name.charAt(0)}
        </div>
      )}
      {isOnline && (
        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
      )}
    </div>
  )
}