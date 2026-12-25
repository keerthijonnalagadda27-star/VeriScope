import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import ConfidenceMeter from '../components/ConfidenceMeter'
import RedFlags from '../components/RedFlags'
import ResultCard from '../components/ResultCard'
import SpreadMap from '../components/SpreadMap'

function Dashboard() {
    const navigate = useNavigate()
    const [activeTab, setActiveTab] = useState('text')
    const [textInput, setTextInput] = useState('')
    const [urlInput, setUrlInput] = useState('')
    const [imageFile, setImageFile] = useState(null)
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState(null)
    const [dnaResult, setDnaResult] = useState(null)
    const [error, setError] = useState('')

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (!token) navigate('/')
    }, [])

    const handleLogout = () => {
        localStorage.removeItem('token')
        window.location.href = '/'
    }

    const handleVerify = async () => {
        setError('')
        setResult(null)
        setDnaResult(null)
        setLoading(true)

        try {
            let response

            if (activeTab === 'text') {
                if (!textInput.trim()) { setError('Please enter some text'); setLoading(false); return }
                response = await api.post('/verify/text', { text: textInput })
                const dna = await api.post('/verify/dna', { text: response.data.title || urlInput })
                setDnaResult(dna.data)

            } else if (activeTab === 'url') {
                if (!urlInput.trim()) { setError('Please enter a URL'); setLoading(false); return }
                response = await api.post('/verify/url', { url: urlInput })
                const dna = await api.post('/verify/dna', { text: urlInput })
                setDnaResult(dna.data)

            } else if (activeTab === 'image') {
                if (!imageFile) { setError('Please select an image'); setLoading(false); return }
                const formData = new FormData()
                formData.append('file', imageFile)
                response = await api.post('/verify/image', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                })
            }

            setResult(response.data)
        } catch (err) {
            setError(err.response?.data?.detail || 'Something went wrong')
        }
        setLoading(false)
    }

    return (
        <div className="min-h-screen bg-gray-50">

            {/* idi header */}
            <header className="border-b border-gray-200 bg-white sticky top-0 z-50">
                <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-xl">🔍</span>
                        <div>
                            <h1 className="text-gray-900 font-bold text-lg">VeriScope</h1>
                            <p className="text-gray-400 text-xs">AI fake news detector</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="text-gray-500 hover:text-gray-900 text-sm border border-gray-200 hover:border-gray-400 px-4 py-2 rounded-lg transition-all bg-white"
                    >Logout</button>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-6 py-8">

                {/* input card */}
                <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 shadow-sm">
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-4">Verify Content</p>

                    <div className="flex gap-2 mb-5">
                        {['text', 'url', 'image'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                                    activeTab === tab
                                        ? 'bg-gray-900 text-white'
                                        : 'text-gray-500 border border-gray-200 hover:border-gray-400 hover:text-gray-900 bg-white'
                                }`}
                            >
                                {tab === 'text' ? '📝 Text' : tab === 'url' ? '🔗 URL' : '🖼️ Image'}
                            </button>
                        ))}
                    </div>

                    {activeTab === 'text' && (
                        <textarea
                            value={textInput}
                            onChange={(e) => setTextInput(e.target.value)}
                            placeholder="Paste a news article or claim to verify..."
                            rows={4}
                            className="w-full bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 rounded-lg px-4 py-3 text-sm outline-none focus:border-gray-900 transition-all resize-none"
                        />
                    )}

                    {activeTab === 'url' && (
                        <input
                            type="url"
                            value={urlInput}
                            onChange={(e) => setUrlInput(e.target.value)}
                            placeholder="https://example.com/news-article"
                            className="w-full bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 rounded-lg px-4 py-3 text-sm outline-none focus:border-gray-900 transition-all"
                        />
                    )}

                    {activeTab === 'image' && (
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-900 transition-all">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setImageFile(e.target.files[0])}
                                className="hidden"
                                id="image-upload"
                            />
                            <label htmlFor="image-upload" className="cursor-pointer">
                                <div className="text-4xl mb-3">🖼️</div>
                                <p className="text-gray-400 text-sm">
                                    {imageFile ? imageFile.name : 'Click to upload image or meme'}
                                </p>
                            </label>
                        </div>
                    )}

                    {error && (
                        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-red-600 text-sm">{error}</p>
                        </div>
                    )}

                    <div className="flex justify-end mt-4">
                        <button
                            onClick={handleVerify}
                            disabled={loading}
                            className="bg-gray-900 hover:bg-gray-800 disabled:opacity-50 text-white px-8 py-3 rounded-lg font-medium text-sm transition-all flex items-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Analyzing...
                                </>
                            ) : '🔍 Verify Now'}
                        </button>
                    </div>
                </div>

                {/* results */}
                {result && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <ConfidenceMeter
                            verdict={result.verdict}
                            confidence={result.confidence}
                            fakeProb={result.fake_probability}
                            realProb={result.real_probability}
                        />
                        <ResultCard
                            explanation={result.explanation}
                            recommendation={result.recommendation}
                        />
                    </div>
                )}

                {result?.red_flags && (
                    <div className="mb-6">
                        <RedFlags flags={result.red_flags} />
                    </div>
                )}

                {dnaResult?.dna_available && (
                    <div className="mb-6">
                        <SpreadMap dnaData={dnaResult} />
                    </div>
                )}

            </main>
        </div>
    )
}

export default Dashboard

