import { useState, useRef } from 'react'

export default function DiseaseDetectPage() {
    const [file, setFile] = useState(null)
    const [preview, setPreview] = useState(null)
    const [result, setResult] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const fileInputRef = useRef(null)

    const handleFileChange = (e) => {
        const selected = e.target.files[0]
        if (selected) {
            setFile(selected)
            setPreview(URL.createObjectURL(selected))
            setResult(null)
            setError(null)
        }
    }

    const handleDragOver = (e) => {
        e.preventDefault()
    }

    const handleDrop = (e) => {
        e.preventDefault()
        const dropped = e.dataTransfer.files[0]
        if (dropped && dropped.type.startsWith('image/')) {
            setFile(dropped)
            setPreview(URL.createObjectURL(dropped))
            setResult(null)
            setError(null)
        }
    }

    const handleSubmit = async () => {
        if (!file) {
            setError('Please select an image first.')
            return
        }

        setLoading(true)
        setResult(null)
        setError(null)

        const formData = new FormData()
        formData.append('file', file)

        try {
            const response = await fetch('http://127.0.0.1:8000/api/detect-disease', {
                method: 'POST',
                body: formData,
            })
            if (!response.ok) {
                const errData = await response.json().catch(() => ({}))
                throw new Error(errData.detail || `Server error ${response.status}`)
            }
            const data = await response.json()
            setResult(data)
        } catch (e) {
            setError(e.message || 'Failed to reach the backend.')
        } finally {
            setLoading(false)
        }
    }

    const handleReset = () => {
        setFile(null)
        setPreview(null)
        setResult(null)
        setError(null)
        if (fileInputRef.current) fileInputRef.current.value = ''
    }

    return (
        <>
            <div className="page-header">
                <span className="badge">Computer Vision · Phase 2 Preview</span>
                <h1>🦠 Plant Disease Detector</h1>
                <p>Upload a clear photo of a crop leaf to instantly identify potential diseases.</p>
            </div>

            <div className="form-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
                <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    style={{
                        border: '2px dashed #cbd5e1',
                        borderRadius: '12px',
                        padding: '3rem 2rem',
                        textAlign: 'center',
                        cursor: 'pointer',
                        background: preview ? 'transparent' : '#f8fafc',
                        transition: 'all 0.2s ease',
                        position: 'relative',
                        overflow: 'hidden'
                    }}
                >
                    <input
                        type="file"
                        accept="image/*"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                    />

                    {preview ? (
                        <div style={{ position: 'relative', zIndex: 1 }}>
                            <img
                                src={preview}
                                alt="Leaf preview"
                                style={{ maxHeight: '300px', maxWidth: '100%', borderRadius: '8px', objectFit: 'contain' }}
                            />
                            <div style={{ marginTop: '1rem', color: '#64748b', fontSize: '0.9rem' }}>
                                Click or drag to replace image
                            </div>
                        </div>
                    ) : (
                        <div>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📸</div>
                            <h3 style={{ margin: '0 0 0.5rem 0', color: '#334155' }}>Click to Upload or Drag File Here</h3>
                            <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>Supports JPG, PNG (Max 5MB)</p>
                        </div>
                    )}
                </div>

                <div className="form-submit-bar" style={{ marginTop: '2rem' }}>
                    <button className="btn btn-outline" onClick={handleReset} disabled={loading || !file}>
                        ↺ Clear
                    </button>
                    <button className="btn btn-primary" onClick={handleSubmit} disabled={loading || !file}>
                        {loading ? <><span className="spinner" /> Analyzing…</> : <><span>🔍</span> Analyze Image</>}
                    </button>
                </div>
            </div>

            {result && result.status === 'success' && (
                <div className="result-card stressed" style={{ maxWidth: '600px', margin: '2rem auto 0' }}>
                    <div className="result-emoji">🚨</div>
                    <div style={{ width: '100%' }}>
                        <div className="result-label">Detection Result</div>
                        <div className="result-status" style={{ fontSize: '1.4rem', marginTop: '0.4rem', color: '#dc2626' }}>
                            {result.disease} <span style={{ fontSize: '1rem', color: '#64748b', fontWeight: 500 }}>({(result.confidence * 100).toFixed(1)}% confidence)</span>
                        </div>
                        <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.6)', borderRadius: '8px' }}>
                            <strong style={{ display: 'block', marginBottom: '0.4rem', color: '#b91c1c' }}>Treatment Recommendation:</strong>
                            {result.treatment_recommendation}
                        </div>
                    </div>
                </div>
            )}

            {error && <div className="error-msg" style={{ maxWidth: '600px', margin: '1rem auto' }}>⚠️ {error}</div>}
        </>
    )
}
