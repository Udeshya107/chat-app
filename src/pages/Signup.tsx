import {useState} from 'react'
import type {SyntheticEvent} from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {supabase} from '../lib/supabase'

export default function Signup() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const {error} = await supabase.auth.signUp({
      email,
      password,
      options: {data: {username}},
    })

    setSubmitting(false)
    if (error) {
      setError(error.message)
      return
    }
    navigate('/')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form onSubmit={handleSubmit} 
        className="bg-white  p-8 rounded-xl shadow w-full max-w-sm space-y-4">
          <h1 className="text-2xl font-bold text-black">Create account</h1>

          <input 
            className="w-full border rounded px-3 py-2"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <input 
            className="w-full border rounded px-3 py-2"
            placeholder="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className="w-full border rounded px-3 py-2" 
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="text-red-600 text-sm">{error} </p>}

          <button 
            type="submit"
            disabled={submitting}
            className="w-full bg-green-600 text-white rounded py-2 font-medium hover:bg-green-700 disabled:opacity-50"
          >
            {submitting ? 'Creating...' : 'Sign up'}
          </button>

          <p className="text-sm text-center">
            Already hav an account?{''}
            <Link to="/login" className="text-green-700 underline">Log in</Link>
          </p>
      </form>
    </div>
  )
}
