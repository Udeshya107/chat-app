/* eslint-disable react-refresh/only-export-components */
import {createContext, useContext, useState, useEffect} from 'react'
import type {Session, User} from '@supabase/supabase-js'
import type {ReactNode} from 'react'
import {supabase} from '../lib/supabase'

interface AuthContextType {
  user: User | null
  session: Session | null
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user:null,
  session:null,
  loading:true,
  signOut: async() => {},
})

export function AuthProvider({children}:{children: ReactNode}) {
  const [session, setSession ] = useState<Session | null>(null)
  const[loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({data}) => {
      setSession(data.session)
      setLoading(false)
    })

    const {data:listener} = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => listener.subscription.unsubscribe()
  },[])

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return(
    <AuthContext.Provider value={{user: session?.user ?? null, session, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)