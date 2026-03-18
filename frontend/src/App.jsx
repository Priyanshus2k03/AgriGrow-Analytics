import { useState } from 'react'
import DashboardPage from './pages/DashboardPage'
import PredictPage from './pages/PredictPage'
import CropRecommendPage from './pages/CropRecommendPage'
import YieldPredictPage from './pages/YieldPredictPage'
import DiseaseDetectPage from './pages/DiseaseDetectPage'
import ChatbotPage from './pages/ChatbotPage'
import './index.css'

const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
    { id: 'predict', label: 'Crop Health', icon: '🌿' },
    { id: 'recommend', label: 'Recommend Crop', icon: '🌱' },
    { id: 'yield', label: 'Predict Yield', icon: '🚜' },
    { id: 'disease', label: 'Detect Disease', icon: '🦠' },
    { id: 'chat', label: 'AI Assistant', icon: '💬' },
]

export default function App() {
    const [activePage, setActivePage] = useState('dashboard')

    return (
        <div className="app-shell">
            {/* ---- Sidebar ---- */}
            <aside className="sidebar">
                <div className="sidebar-logo">
                    <span className="logo-icon">🌾</span>
                    <span className="logo-text">AgriGrow</span>
                </div>

                <nav>
                    {NAV_ITEMS.map(item => (
                        <div
                            key={item.id}
                            className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                            onClick={() => setActivePage(item.id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={e => e.key === 'Enter' && setActivePage(item.id)}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            {item.label}
                        </div>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    AgriGrow Intelligence v1.0<br />
                    Final Year Project · 2026
                </div>
            </aside>

            {/* ---- Main Content ---- */}
            <main className="main-content">
                {activePage === 'dashboard' && <DashboardPage onNavigate={setActivePage} />}
                {activePage === 'predict' && <PredictPage />}
                {activePage === 'recommend' && <CropRecommendPage />}
                {activePage === 'yield' && <YieldPredictPage />}
                {activePage === 'disease' && <DiseaseDetectPage />}
                {activePage === 'chat' && <ChatbotPage />}
            </main>
        </div>
    )
}
