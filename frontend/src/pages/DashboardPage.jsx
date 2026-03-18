export default function DashboardPage({ onNavigate }) {
    const stats = [
        { icon: '🌡️', value: '34°C', label: 'Avg Temperature' },
        { icon: '💧', value: '68%', label: 'Soil Moisture' },
        { icon: '🌱', value: '92%', label: 'Crop Coverage' },
        { icon: '⚠️', value: '3', label: 'Stress Alerts' },
    ]

    return (
        <>
            <div className="page-header">
                <span className="badge">AI Decision Support</span>
                <h1>Farm Intelligence Dashboard</h1>
                <p>Monitor your fields and run AI-powered crop health predictions in real time.</p>
            </div>

            {/* Stat Cards */}
            <div className="stats-grid">
                {stats.map((s, i) => (
                    <div className="stat-card" key={i}>
                        <div className="stat-icon">{s.icon}</div>
                        <div className="stat-value">{s.value}</div>
                        <div className="stat-label">{s.label}</div>
                    </div>
                ))}
            </div>

            {/* CTA Banner */}
            <div className="cta-banner">
                <div>
                    <h2>🔬 Run a Crop Health Analysis</h2>
                    <p>
                        Feed your farm's environmental and soil data into our Random Forest model
                        to instantly detect whether your crops are <strong>Healthy</strong> or{' '}
                        <strong>Stressed</strong>.
                    </p>
                </div>
                <button
                    className="btn btn-primary"
                    id="go-to-predict-btn"
                    onClick={() => onNavigate('predict')}
                >
                    <span>🌿</span> Analyse Now
                </button>
            </div>

            {/* Info Grid */}
            <div className="info-grid">
                <div className="info-card">
                    <div className="card-tag">Phase 1 · Live</div>
                    <h3>🌾 Tabular Health Prediction</h3>
                    <p>
                        Input 23 environmental parameters — including NDVI, soil pH, pest
                        hotspots, and rainfall — and get an instant ML-powered health
                        diagnosis for your farm.
                    </p>
                </div>
                <div className="info-card">
                    <div className="card-tag">Phase 2 · Coming Soon</div>
                    <h3>🧬 Leaf Disease Detection</h3>
                    <p>
                        Upload a photo of a leaf and our forthcoming CNN model will identify
                        diseases like Early Blight, Powdery Mildew, or Rust with high
                        confidence, along with treatment recommendations.
                    </p>
                </div>
                <div className="info-card">
                    <div className="card-tag">Technology</div>
                    <h3>⚡ Powered By</h3>
                    <p>
                        <strong>FastAPI</strong> backend · <strong>Random Forest</strong>{' '}
                        (scikit-learn) · <strong>React + Vite</strong> frontend · Phase 2
                        will add a <strong>TensorFlow/PyTorch CNN</strong> for image
                        classification.
                    </p>
                </div>
            </div>
        </>
    )
}
