import { useEffect, useState } from 'react';
import { getDashboardStats, type DashboardStats, type TriageLevel } from '../../services/api-patient';

const TRIAGE_LABELS: Record<TriageLevel, string> = { CRITICO: 'Crítico', GRAVE: 'Grave', MODERADO: 'Moderado', LEVE: 'Leve' };
const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pendiente', OPTIMIZING: 'Optimizando', DISPATCHED: 'Despachado',
  ON_ROUTE: 'En ruta', ARRIVED: 'Llegó', CANCELLED: 'Cancelado',
};

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' });
}
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('es-BO', { day: '2-digit', month: 'short' });
}

export function PanelDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), 15000);
    return () => clearInterval(id);
  }, []);

  async function load() {
    try {
      const data = await getDashboardStats();
      setStats(data);
      setError(null);
    } catch {
      setError('No se pudo cargar el dashboard');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="panel-loading">⏳ Cargando estadísticas…</div>;
  if (error || !stats) return <div className="panel-loading">⚠️ {error}</div>;

  return (
    <>
      <div className="panel-topbar">
        <h1 className="panel-page-title">Dashboard</h1>
        <div className="panel-topbar-actions">
          <span style={{ fontSize: 12, color: '#64748b' }}>
            Actualiza cada 15s
          </span>
          <button className="panel-btn panel-btn-ghost" onClick={() => void load()}>↻ Actualizar</button>
        </div>
      </div>

      <div className="panel-content">
        <div className="panel-stats-grid">
          <div className="stat-card">
            <div className="stat-card-icon">🚨</div>
            <div className="stat-card-label">Emergencias hoy</div>
            <div className="stat-card-value">{stats.emergenciesToday}</div>
            <div className="stat-card-sub">Total: {stats.totalEmergencies}</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon">🚑</div>
            <div className="stat-card-label">Ambulancias libres</div>
            <div className="stat-card-value">{stats.ambulanciasDisponibles}</div>
            <div className="stat-card-sub">de {stats.totalAmbulances} en total</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon">🏥</div>
            <div className="stat-card-label">Pacientes atendidos</div>
            <div className="stat-card-value">{stats.totalPacientes}</div>
            <div className="stat-card-sub">registros totales</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon">⏱</div>
            <div className="stat-card-label">ETA promedio</div>
            <div className="stat-card-value">{stats.avgEtaMinutes}</div>
            <div className="stat-card-sub">minutos estimados</div>
          </div>
        </div>

        {/* Distribución de triaje */}
        <p className="panel-section-title">Distribución por Triaje</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 28 }}>
          {(Object.keys(stats.triageDistribution) as TriageLevel[]).map((level) => (
            <div key={level} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: '12px 18px', textAlign: 'center', minWidth: 90 }}>
              <div style={{ marginBottom: 6 }}>
                <span className={`badge-triage ${level}`}>{TRIAGE_LABELS[level]}</span>
              </div>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#1e293b' }}>{stats.triageDistribution[level]}</div>
            </div>
          ))}
        </div>

        {/* Actividad reciente */}
        <p className="panel-section-title">Actividad Reciente</p>
        <div className="panel-table-wrap">
          <table className="panel-table">
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Triaje</th>
                <th>Ambulancia</th>
                <th>Hospital</th>
                <th>Estado</th>
                <th>Fecha / Hora</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentActivity.length === 0 && (
                <tr><td colSpan={6} className="panel-table-empty">Sin emergencias registradas aún</td></tr>
              )}
              {stats.recentActivity.map((row) => (
                <tr key={row.emergencyId}>
                  <td style={{ fontWeight: 600 }}>{row.patientName ?? <span style={{ color: '#94a3b8' }}>Desconocido</span>}</td>
                  <td>
                    {row.triageLevel
                      ? <span className={`badge-triage ${row.triageLevel}`}>{TRIAGE_LABELS[row.triageLevel]}</span>
                      : <span style={{ color: '#94a3b8' }}>—</span>}
                  </td>
                  <td>{row.ambulanceCode ?? <span style={{ color: '#94a3b8' }}>—</span>}</td>
                  <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {row.hospitalName ?? <span style={{ color: '#94a3b8' }}>—</span>}
                  </td>
                  <td><span className={`badge-status ${row.status}`}>{STATUS_LABELS[row.status] ?? row.status}</span></td>
                  <td style={{ color: '#64748b', fontSize: 12 }}>
                    {fmtDate(row.createdAt)} {fmtTime(row.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
