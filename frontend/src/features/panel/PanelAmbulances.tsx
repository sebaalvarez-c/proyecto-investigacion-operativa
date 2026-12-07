import { useEffect, useState } from 'react';
import { getHospitals, type Hospital } from '../../services/api';
import { getAmbulances, type AmbulanceRecord } from '../../services/api-patient';

const STATUS_LABELS: Record<string, string> = {
  AVAILABLE: 'Disponible', DISPATCHED: 'Despachada', ON_ROUTE: 'En ruta',
  ARRIVED: 'Llegó', UNAVAILABLE: 'No disponible',
};

export function PanelAmbulances() {
  const [ambulances, setAmbulances] = useState<AmbulanceRecord[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), 10000);
    return () => clearInterval(id);
  }, []);

  async function load() {
    try {
      const [ambs, hosps] = await Promise.all([getAmbulances(), getHospitals()]);
      setAmbulances(ambs);
      setHospitals(hosps);
    } finally {
      setLoading(false);
    }
  }

  const hospMap = new Map(hospitals.map((h) => [h.id, h.name]));
  const available = ambulances.filter((a) => a.status === 'AVAILABLE').length;

  return (
    <>
      <div className="panel-topbar">
        <h1 className="panel-page-title">Ambulancias</h1>
        <div className="panel-topbar-actions">
          <span style={{ fontSize: 12, color: '#64748b' }}>{available}/{ambulances.length} disponibles</span>
          <button className="panel-btn panel-btn-ghost" onClick={() => void load()}>↻ Actualizar</button>
        </div>
      </div>
      <div className="panel-content">
        {loading && <div className="panel-loading">Cargando ambulancias…</div>}
        {!loading && (
          <div className="amb-grid">
            {ambulances.map((a) => (
              <div key={a.id} className="amb-card">
                <div className="amb-card-header">
                  <div>
                    <div className="amb-code">🚑 {a.code}</div>
                  </div>
                  <span className={`badge-amb ${a.status}`}>{STATUS_LABELS[a.status] ?? a.status}</span>
                </div>
                <div className="amb-detail">
                  <div>Base: {a.currentHospitalId ? (hospMap.get(a.currentHospitalId) ?? 'Hospital') : '—'}</div>
                  <div style={{ marginTop: 4 }}>Tarifa: Bs {a.baseFare} + Bs {a.farePerKm}/km</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
