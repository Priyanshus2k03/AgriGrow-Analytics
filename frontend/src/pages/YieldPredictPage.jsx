import { useState } from 'react'

const DEFAULT_VALUES = {
    Crop_Type: 'Wheat',
    Area_ha: 5.0,
    Temperature: 25.0,
    Humidity: 60.0,
    Rainfall: 20.0,
    Soil_Moisture: 20.0,
    Soil_pH: 6.5,
    Organic_Matter: 2.0,
}

const FIELDS = [
    { key: 'Area_ha', label: 'Total Area (Hectares)', type: 'slider', min: 0.1, max: 100, step: 0.1, unit: ' ha' },
    { key: 'Temperature', label: 'Temperature', type: 'slider', min: 0, max: 50, step: 0.1, unit: ' °C' },
    { key: 'Humidity', label: 'Humidity', type: 'slider', min: 30, max: 100, step: 0.5, unit: ' %' },
    { key: 'Rainfall', label: 'Rainfall', type: 'slider', min: 0, max: 350, step: 1, unit: ' mm' },
    { key: 'Soil_Moisture', label: 'Soil Moisture', type: 'slider', min: 0, max: 50, step: 0.5, unit: ' %' },
    { key: 'Soil_pH', label: 'Soil pH', type: 'slider', min: 0, max: 14, step: 0.1, unit: '' },
    { key: 'Organic_Matter', label: 'Organic Matter', type: 'slider', min: 0, max: 30, step: 0.1, unit: ' %' },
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

export default function YieldPredictPage() {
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
            const response = await fetch('http://127.0.0.1:8000/api/predict-yield', {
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
                <span className="badge">AI Estimation</span>
                <h1>🚜 Crop Yield Predictor</h1>
                <p>Estimate the expected total harvest weight given crop parameters and area size.</p>
            </div>

            <div className="form-card">
                <div className="form-section-header">
                    <span className="form-section-icon">🌾</span>
                    <span className="form-section-title">Field & Crop Details</span>
                </div>

                <div className="form-grid">
                    <div className="form-field">
                        <div className="field-label">
                            <span>Crop Type</span>
                        </div>
                        <select
                            id="field-Crop_Type"
                            value={formData.Crop_Type}
                            onChange={e => handleChange('Crop_Type', e.target.value)}
                        >
                            {['Wheat', 'Rice', 'Maize', 'Soybean', 'Cotton', 'Sugarcane', 'Barley', 'Potato'].map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                    </div>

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
                        {loading ? <><span className="spinner" /> Predicting…</> : <><span>📈</span> Predict Yield</>}
                    </button>
                </div>
            </div>

            {result && result.status === 'success' && (
                <div className="result-card healthy">
                    <div className="result-emoji">⚖️</div>
                    <div style={{ width: '100%' }}>
                        <div className="result-label">Estimated Yield for {result.crop_type}</div>
                        <div className="result-status" style={{ fontSize: '1.8rem', color: '#166534', marginTop: '0.4rem' }}>
                            {result.estimated_yield_kg.toLocaleString()} <span style={{ fontSize: '1rem', fontWeight: 500 }}>kg</span>
                        </div>
                        <div className="result-sub" style={{ marginTop: '0.4rem' }}>
                            Across {result.area_ha} hectares (approx. {(result.estimated_yield_kg / result.area_ha).toLocaleString()} kg/ha)
                        </div>
                    </div>
                </div>
            )}

            {error && <div className="error-msg">⚠️ {error}</div>}
        </>
    )
}
