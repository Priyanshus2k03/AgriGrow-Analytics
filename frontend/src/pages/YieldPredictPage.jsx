import { useState } from 'react'

const CROP_OPTIONS = [
    'Arecanut', 'Arhar/Tur', 'Bajra', 'Banana', 'Barley', 'Black pepper', 'Cardamom', 'Cashewnut', 'Castor seed', 'Coconut', 'Coriander', 'Cotton(lint)', 'Cowpea(Lobia)', 'Dry chillies', 'Garlic', 'Ginger', 'Groundnut', 'Guar seed', 'Horse-gram', 'Jowar', 'Jute', 'Khesari', 'Linseed', 'Maize', 'Masoor', 'Mesta', 'Moong(Green Gram)', 'Moth', 'Niger seed', 'Onion', 'Other  Rabi pulses', 'Other Cereals & Millets', 'Other Kharif pulses', 'Peas & beans (Pulses)', 'Potato', 'Ragi', 'Rapeseed &Mustard', 'Rice', 'Safflower', 'Sannhamp', 'Sesamum', 'Small millets', 'Soyabean', 'Sugarcane', 'Sunflower', 'Sweet potato', 'Tapioca', 'Tobacco', 'Turmeric', 'Urad', 'Wheat'
].sort()

const SEASON_OPTIONS = [
    'Autumn', 'Kharif', 'Rabi', 'Summer', 'Whole Year', 'Winter'
]

const STATE_OPTIONS = [
    'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
]

const DEFAULT_VALUES = {
    Crop: 'Wheat',
    Season: 'Rabi',
    State: 'Punjab',
    Area: 5.0,
    Annual_Rainfall: 1000.0,
    Fertilizer: 150.0,
    Pesticide: 5.0,
}

const FIELDS = [
    { key: 'Area', label: 'Total Area', type: 'slider', min: 0.1, max: 200, step: 0.1, unit: ' ha' },
    { key: 'Annual_Rainfall', label: 'Annual Rainfall', type: 'slider', min: 0, max: 4000, step: 10, unit: ' mm' },
    { key: 'Fertilizer', label: 'Fertilizer Used', type: 'slider', min: 0, max: 50000, step: 10, unit: ' kg' },
    { key: 'Pesticide', label: 'Pesticide Used', type: 'slider', min: 0, max: 5000, step: 1, unit: ' kg' },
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
                            <span>Crop Name</span>
                        </div>
                        <select
                            id="field-Crop"
                            value={formData.Crop}
                            onChange={e => handleChange('Crop', e.target.value)}
                        >
                            {CROP_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                    </div>

                    <div className="form-field">
                        <div className="field-label">
                            <span>Season</span>
                        </div>
                        <select
                            id="field-Season"
                            value={formData.Season}
                            onChange={e => handleChange('Season', e.target.value)}
                        >
                            {SEASON_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                    </div>

                    <div className="form-field">
                        <div className="field-label">
                            <span>State</span>
                        </div>
                        <select
                            id="field-State"
                            value={formData.State}
                            onChange={e => handleChange('State', e.target.value)}
                        >
                            {STATE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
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
                        <div className="result-label">Estimated Yield for {result.crop}</div>
                        <div className="result-status" style={{ fontSize: '1.8rem', color: '#166534', marginTop: '0.4rem' }}>
                            {result.estimated_production_metric_tons.toLocaleString()} <span style={{ fontSize: '1rem', fontWeight: 500 }}>Metric Tons</span>
                        </div>
                        <div className="result-sub" style={{ marginTop: '0.4rem' }}>
                            {result.message}
                        </div>
                    </div>
                </div>
            )}

            {error && <div className="error-msg">⚠️ {error}</div>}
        </>
    )
}
