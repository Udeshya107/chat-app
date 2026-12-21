import {useState} from 'react'
import {Link, useNavigate} from 'react-router-dom'
import type { SyntheticEvent } from 'react'
import {supabase} from '../lib/supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e:SyntheticEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const {error} = await supabase.auth.signInWithPassword({email, password})

    setSubmitting(false)
    if (error) {
      setError(error.message)
      return
    }
    navigate('/')
  }

  return(
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold">Log in</h1>

        <input
          className="w-full border rounded px-3 py-2"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required 
        />
        <input 
          className="w-full border rounded px-3 py-2"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e)=> setPassword(e.target.value)}
          required
        />

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-green-600 text-white rounded py-2 font-medium
          hover:bg-green-700 disabled:opacity-50"
        >
          {submitting?'Loging in....' : 'Log in'}
        </button>

        <p className="text-sm text-center">
          New here?{''}
          <Link to="/signup" className="text-green-700 underline">
            Create an account
          </Link>
        </p>
      </form>
    </div>
  )
}
