import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

function Login() {
    const navigate = useNavigate()
    const [isLogin, setIsLogin] = useState(true)
    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async () => {
        setError('')
        setLoading(true)
        try {
            if (isLogin) {
                const response = await api.post('/auth/login', { email, password })
                localStorage.setItem('token', response.data.access_token)
                window.location.href = '/dashboard'
            } else {
                await api.post('/auth/signup', { full_name: fullName, email, password })
                const response = await api.post('/auth/login', { email, password })
                localStorage.setItem('token', response.data.access_token)
                window.location.href = '/dashboard'
            }
        } catch (err) {
            setError(err.response?.data?.detail || 'Something went wrong')
        }
        setLoading(false)
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            {/* logo and title untaii */}
            <div className="w-full max-w-md p-8 bg-white rounded-2xl border border-gray-200 shadow-sm">
                <div className="text-center mb-8">
                    <div className="text-4xl mb-3">🔍</div>
                    <h1 className="text-2xl font-bold text-gray-900">VeriScope</h1>
                    <p className="text-gray-500 text-sm mt-1">AI-powered fake news detector</p>
                </div>

                {/* login and signup toggle ikkada */}
 
                <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
                    <button
                        onClick={() => setIsLogin(true)}
                        className={`flex-1 py-2 text-sm rounded-md transition-all ${
                            isLogin ? 'bg-gray-900 text-white font-medium' : 'text-gray-500 hover:text-gray-900'
                        }`}
                    >Login</button>
                    <button
                        onClick={() => setIsLogin(false)}
                        className={`flex-1 py-2 text-sm rounded-md transition-all ${
                            !isLogin ? 'bg-gray-900 text-white font-medium' : 'text-gray-500 hover:text-gray-900'
                        }`}
                    >Sign Up</button>
                </div>

                {/* full name field only for signupp */}

                {!isLogin && (
                    <div className="mb-4">
                        <input
                            type="text"
                            placeholder="Full Name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400 rounded-lg px-4 py-3 text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all"
                        />
                    </div>
                )}

                {/* email raase field */}


                <div className="mb-4">
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400 rounded-lg px-4 py-3 text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all"
                    />
                </div>

                {/* password field */}

                <div className="mb-6">
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400 rounded-lg px-4 py-3 text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all"
                    />
                </div>

                {/* mana error message displayy */}

                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-600 text-sm text-center">{error}</p>
                    </div>
                )}

                {/* submit buttonn */}

                <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="w-full bg-gray-900 hover:bg-gray-800 disabled:opacity-50 text-white font-medium py-3 rounded-lg transition-all text-sm"
                >
                    {loading ? 'Please wait...' : (isLogin ? 'Login' : 'Create Account')}
                </button>
            </div>
        </div>
    )
}

export default Login