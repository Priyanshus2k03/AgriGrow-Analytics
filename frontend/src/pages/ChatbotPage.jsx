import { useState, useRef, useEffect } from 'react'

export default function ChatbotPage() {
    const [messages, setMessages] = useState([
        { role: 'assistant', text: 'Hello! I am the AgriGrow AI Assistant. Ask me anything about crop diseases, pest control, or soil health.' }
    ])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const messagesEndRef = useRef(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const handleSend = async (e) => {
        e.preventDefault()
        if (!input.trim() || loading) return

        const userMsg = { role: 'user', text: input.trim() }
        setMessages(prev => [...prev, userMsg])
        setInput('')
        setLoading(true)

        try {
            const response = await fetch('http://127.0.0.1:8000/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: userMsg.text }),
            })

            if (!response.ok) {
                throw new Error(`Server error ${response.status}`)
            }

            const data = await response.json()
            setMessages(prev => [...prev, { role: 'assistant', text: data.response }])
        } catch (e) {
            setMessages(prev => [...prev, { role: 'assistant', text: `⚠️ Error: ${e.message}. Please check if the backend is running.` }])
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ padding: '0 2rem', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div className="page-header" style={{ marginBottom: '1rem' }}>
                <span className="badge">Natural Language Processing</span>
                <h1>💬 AgriGrow AI Assistant</h1>
                <p>Chat with our agricultural AI for instant farming advice and troubleshooting.</p>
            </div>

            <div style={{
                flex: 1,
                background: '#fff',
                borderRadius: '16px',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.06)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                margin: '0 auto',
                width: '100%',
                maxWidth: '900px',
            }}>
                {/* Chat window */}
                <div style={{
                    flex: 1,
                    padding: '2rem',
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.5rem',
                    background: '#f8fafc'
                }}>
                    {messages.map((msg, idx) => (
                        <div key={idx} style={{
                            alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                            maxWidth: '80%',
                            display: 'flex',
                            gap: '1rem',
                            alignItems: 'flex-start'
                        }}>
                            {msg.role === 'assistant' && (
                                <div style={{
                                    width: '40px', height: '40px', borderRadius: '50%', background: '#ecfdf5',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem',
                                    flexShrink: 0
                                }}>🤖</div>
                            )}

                            <div style={{
                                background: msg.role === 'user' ? '#10b981' : '#fff',
                                color: msg.role === 'user' ? '#fff' : '#334155',
                                padding: '1rem 1.5rem',
                                borderRadius: '16px',
                                borderTopRightRadius: msg.role === 'user' ? '4px' : '16px',
                                borderTopLeftRadius: msg.role === 'assistant' ? '4px' : '16px',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                                fontSize: '1rem',
                                lineHeight: '1.5'
                            }}>
                                {msg.text}
                            </div>

                            {msg.role === 'user' && (
                                <div style={{
                                    width: '40px', height: '40px', borderRadius: '50%', background: '#e2e8f0',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem',
                                    flexShrink: 0
                                }}>👤</div>
                            )}
                        </div>
                    ))}
                    {loading && (
                        <div style={{ alignSelf: 'flex-start', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🤖</div>
                            <div className="spinner" style={{ borderColor: '#10b981' }} />
                            <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Thinking...</span>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input area */}
                <form onSubmit={handleSend} style={{
                    padding: '1.5rem',
                    background: '#fff',
                    borderTop: '1px solid #e2e8f0',
                    display: 'flex',
                    gap: '1rem'
                }}>
                    <input
                        type="text"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        placeholder="Type your question here (e.g. 'How do I fix nitrogen deficiency?')"
                        disabled={loading}
                        style={{
                            flex: 1,
                            padding: '1rem 1.5rem',
                            borderRadius: '999px',
                            border: '1px solid #cbd5e1',
                            outline: 'none',
                            fontSize: '1rem',
                            background: '#f8fafc',
                            transition: 'border-color 0.2s',
                        }}
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || loading}
                        className="btn btn-primary"
                        style={{ borderRadius: '999px', padding: '0 2rem', fontWeight: 600 }}
                    >
                        Send ✉️
                    </button>
                </form>
            </div>
        </div>
    )
}
