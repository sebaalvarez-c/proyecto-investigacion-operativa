import { useEffect, useState } from 'react';
import { getActiveDispatches, type ActiveDispatch } from '../../services/api';

export function PanelEmergencias() {
  const [dispatches, setDispatches] = useState<ActiveDispatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), 8000);
    return () => clearInterval(id);
  }, []);

  async function load() {
    try {
      const data = await getActiveDispatches();
      setDispatches(data);
    } finally {
      setLoading(false);
    }
  }

  const filtered = dispatches.filter((d) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return d.ambulanceCode.toLowerCase().includes(q) || d.hospitalName.toLowerCase().includes(q) || d.emergencyDescription.toLowerCase().includes(q);
  });

  return (
    <>
      <div className="panel-topbar">
        <h1 className="panel-page-title">Emergencias Activas</h1>
        <div className="panel-topbar-actions">
          <span style={{ fontSize: 12, color: '#64748b' }}>Actualiza cada 8s</span>
          <button className="panel-btn panel-btn-ghost" onClick={() => void load()}>↻ Actualizar</button>
        </div>
      </div>
      <div className="panel-content">
        <div className="panel-filter-bar">
          <input
            className="panel-search"
            placeholder="Buscar por ambulancia, hospital o descripción…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="panel-table-wrap">
          <table className="panel-table">
            <thead>
              <tr>
                <th>Ambulancia</th>
                <th>Descripción</th>
                <th>Hospital destino</th>
                <th>ETA recogida</th>
                <th>ETA traslado</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={6} className="panel-table-empty">Cargando…</td></tr>}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={6} className="panel-table-empty">Sin emergencias activas en este momento</td></tr>
              )}
              {filtered.map((d) => (
                <tr key={d.emergencyId}>
                  <td style={{ fontWeight: 700, color: '#0c9e94' }}>{d.ambulanceCode}</td>
                  <td style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.emergencyDescription}</td>
                  <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.hospitalName}</td>
                  <td>{d.etaPickupMinutes > 0 ? `${d.etaPickupMinutes} min` : <span style={{ color: '#16a34a', fontWeight: 700 }}>En lugar</span>}</td>
                  <td>{d.etaTransferMinutes > 0 ? `${d.etaTransferMinutes} min` : '—'}</td>
                  <td><span className="badge-status ON_ROUTE">En ruta</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 8 }}>
          Para el historial completo de emergencias, consultá la sección <strong>Pacientes</strong>.
        </p>
      </div>
    </>
  );
}
