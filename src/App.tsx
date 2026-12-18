import { useEffect } from 'react'
import { supabase } from './lib/supabase'

function App() {
  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      console.log('Supabase connected:', { data, error })
    })
  }, [])

  return (
    <h1 className="text-3xl font-bold text-blue-600">
      Chat app
    </h1>
  )
}

export default App