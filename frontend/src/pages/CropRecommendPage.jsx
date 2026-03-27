import { useState } from 'react'

const DEFAULT_VALUES = {
    N: 50.0,
    P: 50.0,
    K: 50.0,
    Temperature: 25.0,
    Humidity: 60.0,
    Soil_pH: 6.5,
    Rainfall: 100.0,
}

const FIELDS = [
    { key: 'N', label: 'Nitrogen (N) Content', type: 'slider', min: 0, max: 150, step: 1, unit: ' ratio' },
    { key: 'P', label: 'Phosphorous (P) Content', type: 'slider', min: 0, max: 150, step: 1, unit: ' ratio' },
    { key: 'K', label: 'Potassium (K) Content', type: 'slider', min: 0, max: 250, step: 1, unit: ' ratio' },
    { key: 'Temperature', label: 'Temperature', type: 'slider', min: 0, max: 50, step: 0.1, unit: ' °C' },
    { key: 'Humidity', label: 'Humidity', type: 'slider', min: 10, max: 100, step: 0.5, unit: ' %' },
    { key: 'Soil_pH', label: 'Soil pH', type: 'slider', min: 0, max: 14, step: 0.1, unit: '' },
    { key: 'Rainfall', label: 'Rainfall', type: 'slider', min: 0, max: 400, step: 1, unit: ' mm' },
]

function FormField({ field, value, onChange }) {
    return (
        <div className="form-field">
            <div className="field-label">
                <span>{field.label}</span>
                <span className="field-value">{Number(value).toFixed(field.step < 1 ? 1 : 0)}{field.unit}</span>
            </div>
            <input
                id={`field-${field.key}`}
                type="range"
                min={field.min}
                max={field.max}
                step={field.step}
                value={value}
                onChange={e => onChange(field.key, parseFloat(e.target.value))}
            />
        </div>
    )
}

export default function CropRecommendPage() {
    const [formData, setFormData] = useState({ ...DEFAULT_VALUES })
    const [result, setResult] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const handleChange = (key, value) => {
        setFormData(prev => ({ ...prev, [key]: value }))
        if (result) setResult(null)
        if (error) setError(null)
    }

    const handleSubmit = async () => {
        setLoading(true)
        setResult(null)
        setError(null)
        try {
            const response = await fetch('http://127.0.0.1:8000/api/recommend-crop', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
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
        setFormData({ ...DEFAULT_VALUES })
        setResult(null)
        setError(null)
    }

    return (
        <>
            <div className="page-header">
                <span className="badge">AI Recommendation</span>
                <h1>🌱 Ideal Crop Recommender</h1>
                <p>Input your soil nutrients and environmental data to get the top 3 recommended crops.</p>
            </div>

            <div className="form-card">
                <div className="form-section-header">
                    <span className="form-section-icon">🌍</span>
                    <span className="form-section-title">Environment & Soil Parameters</span>
                </div>
                <div className="form-grid">
                    {FIELDS.map(field => (
                        <FormField
                            key={field.key}
                            field={field}
                            value={formData[field.key]}
                            onChange={handleChange}
                        />
                    ))}
                </div>

                <div className="form-submit-bar">
                    <button className="btn btn-outline" onClick={handleReset} disabled={loading}>
                        ↺ Reset
                    </button>
                    <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
                        {loading ? <><span className="spinner" /> Recommending…</> : <><span>✨</span> Get Recommendations</>}
                    </button>
                </div>
            </div>

            {result && result.recommendations && (
                <div className="result-card healthy">
                    <div className="result-emoji">🏆</div>
                    <div style={{ width: '100%' }}>
                        <div className="result-label">Top Recommended Crops</div>
                        <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                            {result.recommendations.map((rec, index) => (
                                <div key={rec.crop} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.5)', padding: '0.8rem 1rem', borderRadius: '8px' }}>
                                    <span style={{ fontWeight: '600', fontSize: '1.1rem', color: '#166534' }}>
                                        #{index + 1} {rec.crop}
                                    </span>
                                    <span style={{ fontWeight: '700', color: '#059669' }}>
                                        {rec.confidence} Match
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {error && <div className="error-msg">⚠️ {error}</div>}
        </>
    )
}
