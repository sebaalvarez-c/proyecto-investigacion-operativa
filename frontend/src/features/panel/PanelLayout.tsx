import { useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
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
