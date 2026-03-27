import { useState } from 'react'

/* ----------------------------------------------------------------
   Default field values — based on typical mid-range farm readings
---------------------------------------------------------------- */
const DEFAULT_VALUES = {
    Field_Boundaries: 2,
    Elevation_Data: 55.0,
    Canopy_Coverage: 50.0,
    NDVI: 0.50,
    SAVI: 0.40,
    Chlorophyll_Content: 1.0,
    Leaf_Area_Index: 1.7,
    Crop_Stress_Indicator: 50,
    Temperature: 25.0,
    Humidity: 60.0,
    Rainfall: 20.0,
    Wind_Speed: 2.0,
    Soil_Moisture: 20.0,
    Soil_pH: 6.5,
    Organic_Matter: 2.0,
    Pest_Hotspots: 0,
    Weed_Coverage: 2.8,
    Pest_Damage: 50,
    Crop_Growth_Stage: 2,
    Expected_Yield: 3000.0,
    Crop_Type: 'Wheat',
    Water_Flow: 25.0,
    Drainage_Features: 0,
}

/* ----------------------------------------------------------------
   Field definitions — grouped into logical sections
---------------------------------------------------------------- */
const SECTIONS = [
    {
        title: 'Remote Sensing & Vegetation',
        icon: '🛰️',
        fields: [
            { key: 'NDVI', label: 'NDVI', type: 'slider', min: -0.2, max: 1.2, step: 0.01, unit: '' },
            { key: 'SAVI', label: 'SAVI', type: 'slider', min: -0.2, max: 1.2, step: 0.01, unit: '' },
            { key: 'Canopy_Coverage', label: 'Canopy Coverage', type: 'slider', min: 0, max: 600, step: 1, unit: '' },
            { key: 'Chlorophyll_Content', label: 'Chlorophyll Content', type: 'slider', min: 0, max: 10, step: 0.1, unit: '' },
            { key: 'Leaf_Area_Index', label: 'Leaf Area Index', type: 'slider', min: 0, max: 10, step: 0.1, unit: '' },
            { key: 'Elevation_Data', label: 'Elevation (m)', type: 'slider', min: 0, max: 150, step: 1, unit: ' m' },
        ],
    },
    {
        title: 'Weather Conditions',
        icon: '🌤️',
        fields: [
            { key: 'Temperature', label: 'Temperature', type: 'slider', min: 0, max: 50, step: 0.1, unit: ' °C' },
            { key: 'Humidity', label: 'Humidity', type: 'slider', min: 30, max: 100, step: 0.5, unit: ' %' },
            { key: 'Rainfall', label: 'Rainfall', type: 'slider', min: 0, max: 350, step: 1, unit: ' mm' },
            { key: 'Wind_Speed', label: 'Wind Speed', type: 'slider', min: 0, max: 20, step: 0.1, unit: ' km/h' },
        ],
    },
    {
        title: 'Soil Characteristics',
        icon: '🪨',
        fields: [
            { key: 'Soil_Moisture', label: 'Soil Moisture', type: 'slider', min: 0, max: 50, step: 0.5, unit: '' },
            { key: 'Soil_pH', label: 'Soil pH', type: 'slider', min: 0, max: 14, step: 0.1, unit: '' },
            { key: 'Organic_Matter', label: 'Organic Matter', type: 'slider', min: 0, max: 30, step: 0.1, unit: ' %' },
            { key: 'Water_Flow', label: 'Water Flow', type: 'slider', min: 0, max: 60, step: 0.5, unit: '' },
        ],
    },
    {
        title: 'Crop & Field Info',
        icon: '🌾',
        fields: [
            {
                key: 'Crop_Type', label: 'Crop Type', type: 'select',
                options: ['Arecanut', 'Arhar/Tur', 'Bajra', 'Banana', 'Barley', 'Black pepper', 'Cardamom', 'Cashewnut', 'Castor seed', 'Coconut', 'Coriander', 'Cotton(lint)', 'Cowpea(Lobia)', 'Dry chillies', 'Garlic', 'Ginger', 'Groundnut', 'Guar seed', 'Horse-gram', 'Jowar', 'Jute', 'Khesari', 'Linseed', 'Maize', 'Masoor', 'Mesta', 'Moong(Green Gram)', 'Moth', 'Niger seed', 'Onion', 'Other  Rabi pulses', 'Other Cereals & Millets', 'Other Kharif pulses', 'Peas & beans (Pulses)', 'Potato', 'Ragi', 'Rapeseed &Mustard', 'Rice', 'Safflower', 'Sannhamp', 'Sesamum', 'Small millets', 'Soyabean', 'Sugarcane', 'Sunflower', 'Sweet potato', 'Tapioca', 'Tobacco', 'Turmeric', 'Urad', 'Wheat'],
            },
            {
                key: 'Crop_Growth_Stage', label: 'Growth Stage', type: 'select',
                options: [
                    { label: '0 — Seedling', value: 0 },
                    { label: '1 — Vegetative', value: 1 },
                    { label: '2 — Flowering', value: 2 },
                    { label: '3 — Grain Fill', value: 3 },
                    { label: '4 — Maturity', value: 4 },
                ],
            },
            {
                key: 'Crop_Stress_Indicator', label: 'Stress Indicator', type: 'slider', min: 0, max: 100, step: 1, unit: ''
            },
            { key: 'Expected_Yield', label: 'Expected Yield', type: 'slider', min: 0, max: 7000, step: 10, unit: ' kg/ha' },
            {
                key: 'Field_Boundaries', label: 'Field Boundaries', type: 'select',
                options: [{ label: '1 — Single Block', value: 1 }, { label: '2 — Multi-Block', value: 2 }, { label: '3 — Complex', value: 3 }],
            },
            {
                key: 'Drainage_Features', label: 'Drainage Features', type: 'select',
                options: [{ label: '0 — None', value: 0 }, { label: '1 — Present', value: 1 }],
            },
        ],
    },
    {
        title: 'Pest & Weed Pressure',
        icon: '🐛',
        fields: [
            {
                key: 'Pest_Hotspots', label: 'Pest Hotspots', type: 'select',
                options: [{ label: '0 — None', value: 0 }, { label: '1 — Present', value: 1 }]
            },
            {
                key: 'Pest_Damage', label: 'Pest Damage', type: 'slider', min: 0, max: 100, step: 1, unit: ''
            },
            { key: 'Weed_Coverage', label: 'Weed Coverage', type: 'slider', min: 0, max: 15, step: 0.1, unit: '' },
        ],
    },
]

/* ----------------------------------------------------------------
   Helper: render a single field
---------------------------------------------------------------- */
function FormField({ field, value, onChange }) {
    if (field.type === 'slider') {
        return (
            <div className="form-field">
                <div className="field-label">
                    <span>{field.label}</span>
                    <span className="field-value">{Number(value).toFixed(field.step < 1 ? 2 : 0)}{field.unit}</span>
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

    // Select (categorical / ordinal)
    const isObjectOptions = field.options && typeof field.options[0] === 'object'
    return (
        <div className="form-field">
            <div className="field-label">
                <span>{field.label}</span>
            </div>
            <select
                id={`field-${field.key}`}
                value={value}
                onChange={e => {
                    const raw = e.target.value
                    onChange(field.key, isObjectOptions ? (Number.isInteger(parseInt(raw)) ? parseInt(raw) : raw) : raw)
                }}
            >
                {field.options.map(opt =>
                    typeof opt === 'string'
                        ? <option key={opt} value={opt}>{opt}</option>
                        : <option key={opt.value} value={opt.value}>{opt.label}</option>
                )}
            </select>
        </div>
    )
}

/* ----------------------------------------------------------------
   Result Banner
---------------------------------------------------------------- */
function ResultBanner({ result }) {
    if (!result) return null
    const isHealthy = result.prediction_code === 1
    return (
        <div className={`result-card ${isHealthy ? 'healthy' : 'stressed'}`}>
            <div className="result-emoji">{isHealthy ? '✅' : '🚨'}</div>
            <div>
                <div className="result-label">AI Prediction Result</div>
                <div className="result-status">{result.farm_status}</div>
                <div className="result-sub">
                    {isHealthy
                        ? 'Your crops are in good condition. Continue current practices.'
                        : 'Immediate intervention recommended. Check irrigation, soil, and pest activity.'}
                </div>
            </div>
        </div>
    )
}

/* ----------------------------------------------------------------
   Main PredictPage component
---------------------------------------------------------------- */
export default function PredictPage() {
    const [formData, setFormData] = useState({ ...DEFAULT_VALUES })
    const [result, setResult] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const handleChange = (key, value) => {
        setFormData(prev => ({ ...prev, [key]: value }))
        // Clear stale result when user tweaks inputs
        if (result) setResult(null)
        if (error) setError(null)
    }

    const handleSubmit = async () => {
        setLoading(true)
        setResult(null)
        setError(null)
        try {
            const response = await fetch('http://127.0.0.1:8000/api/predict-health', {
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
            setError(e.message || 'Failed to reach the backend. Is the FastAPI server running?')
        } finally {
            setLoading(false)
        }
    }

    const handleReset = () => {
        setFormData({ ...DEFAULT_VALUES })
        setResult(null)
        setError(null)
    }

    const handleLoadStressed = () => {
        setFormData({
            Field_Boundaries: 3,
            Elevation_Data: 20.75,
            Canopy_Coverage: 6.86,
            NDVI: 0.41,
            SAVI: 0.16,
            Chlorophyll_Content: 0.96,
            Leaf_Area_Index: 1.0,
            Crop_Stress_Indicator: 11,
            Temperature: 11.47,
            Humidity: 38.64,
            Rainfall: 15.17,
            Wind_Speed: 5.89,
            Soil_Moisture: 28.45,
            Soil_pH: 6.6,
            Organic_Matter: 2.48,
            Pest_Hotspots: 0,
            Weed_Coverage: 2.1,
            Pest_Damage: 27,
            Crop_Growth_Stage: 2,
            Expected_Yield: 1409.7,
            Crop_Type: 'Maize',
            Water_Flow: 34.82,
            Drainage_Features: 0,
        })
        setResult(null)
        setError(null)
    }

    return (
        <>
            <div className="page-header">
                <span className="badge">Random Forest · Phase 1</span>
                <h1>🌿 Crop Health Predictor</h1>
                <p>Adjust the 23 parameters below, then click Analyse to get an instant AI diagnosis.</p>
            </div>

            <div className="form-card">
                {SECTIONS.map(section => (
                    <div key={section.title}>
                        <div className="form-section-header">
                            <span className="form-section-icon">{section.icon}</span>
                            <span className="form-section-title">{section.title}</span>
                        </div>
                        <div className="form-grid">
                            {section.fields.map(field => (
                                <FormField
                                    key={field.key}
                                    field={field}
                                    value={formData[field.key]}
                                    onChange={handleChange}
                                />
                            ))}
                        </div>
                    </div>
                ))}

                {/* Submit / Reset bar */}
                <div className="form-submit-bar">
                    <button
                        className="btn btn-outline"
                        id="reset-btn"
                        onClick={handleReset}
                        disabled={loading}
                    >
                        ↺ Reset
                    </button>
                    <button
                        className="btn btn-outline"
                        style={{ borderColor: '#ef4444', color: '#ef4444' }}
                        onClick={handleLoadStressed}
                        disabled={loading}
                    >
                        🚨 Load Stressed Sample
                    </button>
                    <button
                        className="btn btn-primary"
                        id="predict-btn"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading
                            ? <><span className="spinner" /> Analysing…</>
                            : <><span>🔬</span> Analyse Crop Health</>
                        }
                    </button>
                </div>
            </div>

            {/* Result Banner */}
            <ResultBanner result={result} />

            {/* Error message */}
            {error && (
                <div className="error-msg" id="error-msg">
                    ⚠️ {error}
                </div>
            )}
        </>
    )
}
