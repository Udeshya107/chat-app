import {useAuth} from '../context/AuthContext' 
import {useState, useEffect} from 'react'
import type {Profile} from '../types'
import {supabase} from '../lib/supabase'

export default function Chat() {

  const {user, signOut} = useAuth()
  const [profile, setProfile] = useState<Profile | null>(null)

  useEffect(() => {
    if (!user) return
      supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
      .then(({data, error}) => {
        if (error) console.error(error)
        else setProfile(data)
      })
  },[user])

  return (
    <div className="p-8 space-y-4">
      <h1 className="text-2xl fpnt-bold">
        Welcome, {profile?.username ?? '....'}
      </h1>
      <p className="bg-gray-200">{user?.email}</p>
      <button 
        onClick={signOut}
        className="bg-gray-800 text-white rounded px-4 py-2"
      >
        Log out
      </button>
    </div>
  )
}