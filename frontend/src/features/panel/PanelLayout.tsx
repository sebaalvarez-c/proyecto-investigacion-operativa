import { useState } from 'react';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import './panel.css';
import { PanelAmbulances } from './PanelAmbulances';
import { PanelDashboard } from './PanelDashboard';
import { PanelEmergencias } from './PanelEmergencias';
import { PanelHospitales } from './PanelHospitales';
import { PanelPacientes } from './PanelPacientes';

type Section = 'dashboard' | 'emergencias' | 'pacientes' | 'ambulancias' | 'hospitales';

const NAV_ITEMS: { id: Section; icon: string; label: string; path: string }[] = [
  { id: 'dashboard', icon: '📊', label: 'Inicio', path: '' },
  { id: 'emergencias', icon: '🚨', label: 'Emergencias', path: 'emergencias' },
  { id: 'pacientes', icon: '🏥', label: 'Pacientes', path: 'pacientes' },
  { id: 'ambulancias', icon: '🚑', label: 'Ambulancias', path: 'ambulancias' },
  { id: 'hospitales', icon: '🏨', label: 'Hospitales', path: 'hospitales' },
];

export function PanelLayout() {
  const [active, setActive] = useState<Section>('dashboard');
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="panel-shell">
      <aside className="panel-sidebar">
        <Link to="/panel" className="panel-logo" onClick={() => setActive('dashboard')}>
          <div className="panel-logo-mark">E</div>
          <div>
            <div className="panel-logo-text">EmergIA</div>
            <div className="panel-logo-sub">PANEL CENTRAL</div>
          </div>
        </Link>

        <nav className="panel-nav">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.id}
              to={`/panel/${item.path}`}
              style={{ textDecoration: 'none' }}
            >
              <button
                className={`panel-nav-item${active === item.id ? ' active' : ''}`}
                onClick={() => setActive(item.id)}
              >
                <span className="panel-nav-icon">{item.icon}</span>
                <span className="panel-nav-label">{item.label}</span>
              </button>
            </Link>
          ))}
        </nav>

        <div className="panel-sidebar-footer">
          <Link to="/dispatch" style={{ color: 'inherit', textDecoration: 'none', display: 'block', marginBottom: 6 }}>
            ← Despacho
          </Link>
          <button
            onClick={handleLogout}
            style={{
              background: 'none', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 7,
              color: 'rgba(255,255,255,0.5)', fontSize: 12, padding: '5px 10px',
              cursor: 'pointer', width: '100%', marginBottom: 6, transition: 'border-color 0.2s, color 0.2s',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = '#fff'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.4)'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.5)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.15)'; }}
          >
            Cerrar sesión
          </button>
          Santa Cruz · Bolivia
        </div>
      </aside>

      <main className="panel-main">
        <Routes>
          <Route index element={<PanelDashboard />} />
          <Route path="emergencias" element={<PanelEmergencias />} />
          <Route path="pacientes" element={<PanelPacientes />} />
          <Route path="ambulancias" element={<PanelAmbulances />} />
          <Route path="hospitales" element={<PanelHospitales />} />
        </Routes>
      </main>
    </div>
  );
}
