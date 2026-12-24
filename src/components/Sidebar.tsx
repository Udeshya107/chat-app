import type {Profile} from '../types'
import {useState, useEffect} from 'react'
import {useAuth} from '../context/AuthContext'
import {supabase} from '../lib/supabase'

interface Props {
  selectedId: string | null
  onSelect: (profile:Profile) => void
}

export default function Sidebar({selectedId, onSelect}: Props) {
  const {user, signOut} = useAuth()
  const [users, setUsers] = useState<Profile[]>([])

  useEffect (() => {
    if (!user) return
    supabase
      .from('profiles')
      .select('*')
      .neq('id', user.id)
      .order('username')
      .then(({data, error}) => {
        if (error) console.log(error)
        else setUsers(data ?? [])
      })
  }, [user])

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 bg-gray-100 border-b flex items-center justify-between">
        <span className="font-semibold">Chats</span>
        <button onClick={signOut} className="text-sm text-gray-600 underline">
          Log out
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {users.map((u) => (
          <button
            key={u.id}
            onClick={() => onSelect(u)}
            className={`w-full text-left px-4 py-3 border-b hover:bg-gray-50
              ${selectedId === u.id ? 'bg-gray-100' : ''  
              }`}
          >
            {u.username}
          </button>
        ))}
        {users.length === 0 && (
          <p className="p-4 text-sm text-gray-500">No other users yet.</p>
        )}
      </div>
    </div>
  )
}

