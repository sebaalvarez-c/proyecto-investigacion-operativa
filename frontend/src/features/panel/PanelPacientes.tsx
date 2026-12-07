import { useEffect, useState } from 'react';
import { getPatientRecordById, getPatientRecords, type PatientRecord, type PatientRecordDetail, type TriageLevel } from '../../services/api-patient';

const TRIAGE_LABELS: Record<TriageLevel, string> = { CRITICO: 'Crítico', GRAVE: 'Grave', MODERADO: 'Moderado', LEVE: 'Leve' };
const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pendiente', OPTIMIZING: 'Optimizando', DISPATCHED: 'Despachado',
  ON_ROUTE: 'En ruta', ARRIVED: 'Llegó', CANCELLED: 'Cancelado',
};
const EVENT_LABELS: Record<string, string> = {
  CREATED: 'Emergencia creada', OPTIONS_FOUND: 'Opciones calculadas', ASSIGNED: 'Ambulancia asignada',
  ARRIVED_AT_INCIDENT: 'Llegó al incidente', TRANSFER_STARTED: 'Traslado iniciado',
  ARRIVED_AT_HOSPITAL: 'Llegó al hospital', CANCELLED: 'Cancelado',
};

function fmtDateTime(iso: string) {
  return new Date(iso).toLocaleString('es-BO', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function PatientDetailModal({ id, onClose }: { id: string; onClose: () => void }) {
  const [detail, setDetail] = useState<PatientRecordDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPatientRecordById(id).then((d) => { setDetail(d); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  return (
    <div className="panel-modal-overlay" onClick={onClose}>
      <div className="panel-modal" onClick={(e) => e.stopPropagation()}>
        <div className="panel-modal-header">
          <h2 className="panel-modal-title">Expediente del Paciente</h2>
          <button className="panel-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="panel-modal-body">
          {loading && <div className="panel-loading">Cargando…</div>}
          {!loading && !detail && <div className="panel-loading">No se encontró el expediente</div>}
          {detail && (
            <>
              <div className="modal-detail-row"><span className="modal-detail-label">Nombre</span><span className="modal-detail-value">{detail.fullName ?? <em style={{ color: '#94a3b8' }}>No registrado</em>}</span></div>
              <div className="modal-detail-row"><span className="modal-detail-label">Edad</span><span className="modal-detail-value">{detail.age != null ? `${detail.age} años` : <em style={{ color: '#94a3b8' }}>No registrada</em>}</span></div>
              <div className="modal-detail-row">
                <span className="modal-detail-label">Triaje</span>
                <span className="modal-detail-value"><span className={`badge-triage ${detail.triageLevel}`}>{TRIAGE_LABELS[detail.triageLevel]}</span></span>
              </div>
              <div className="modal-detail-row"><span className="modal-detail-label">Notas clínicas</span><span className="modal-detail-value">{detail.conditionNotes ?? <em style={{ color: '#94a3b8' }}>Sin notas</em>}</span></div>
              <div className="modal-detail-row"><span className="modal-detail-label">Descripción</span><span className="modal-detail-value">{detail.emergencyDescription}</span></div>
              <div className="modal-detail-row"><span className="modal-detail-label">Hospital asignado</span><span className="modal-detail-value">{detail.hospitalName ?? '—'}</span></div>
              <div className="modal-detail-row"><span className="modal-detail-label">Ambulancia</span><span className="modal-detail-value">{detail.ambulanceCode ?? '—'}</span></div>
              <div className="modal-detail-row">
                <span className="modal-detail-label">Estado</span>
                <span className="modal-detail-value"><span className={`badge-status ${detail.emergencyStatus}`}>{STATUS_LABELS[detail.emergencyStatus ?? ''] ?? detail.emergencyStatus}</span></span>
              </div>
              <div className="modal-detail-row"><span className="modal-detail-label">Fecha/hora</span><span className="modal-detail-value">{fmtDateTime(detail.createdAt)}</span></div>

              {detail.events.length > 0 && (
                <>
                  <p className="modal-section-title">Línea de tiempo</p>
                  {detail.events.map((ev) => (
                    <div key={ev.id} className="timeline-item">
                      <div className="timeline-dot" />
                      <span className="timeline-time">{new Date(ev.occurredAt).toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })}</span>
                      <span>{EVENT_LABELS[ev.eventType] ?? ev.eventType}</span>
                    </div>
                  ))}
                </>
              )}

              {detail.communications.length > 0 && (
                <>
                  <p className="modal-section-title">Mensajes</p>
                  {detail.communications.map((msg) => (
                    <div key={msg.id} className="msg-item">
                      <span className={`msg-from ${msg.from}`}>{msg.from === 'ambulance' ? '🚑 Amb.' : '🏥 Hosp.'}</span>
                      <span className="msg-text">{msg.isAudio ? `🎤 ${msg.text}` : msg.text}</span>
                      <span className="msg-time">{new Date(msg.createdAt).toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  ))}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function PanelPacientes() {
  const [records, setRecords] = useState<PatientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterTriage, setFilterTriage] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => { void load(); }, []);

  async function load() {
    try {
      const data = await getPatientRecords();
      setRecords(data);
    } finally {
      setLoading(false);
    }
  }

  const filtered = records.filter((r) => {
    const name = r.fullName?.toLowerCase() ?? '';
    const desc = r.emergencyDescription?.toLowerCase() ?? '';
    const matchSearch = !search || name.includes(search.toLowerCase()) || desc.includes(search.toLowerCase()) || r.hospitalName?.toLowerCase().includes(search.toLowerCase()) || false;
    const matchTriage = !filterTriage || r.triageLevel === filterTriage;
    return matchSearch && matchTriage;
  });

  return (
    <>
      <div className="panel-topbar">
        <h1 className="panel-page-title">Pacientes</h1>
        <span style={{ fontSize: 12, color: '#64748b' }}>{records.length} registros</span>
      </div>
      <div className="panel-content">
        <div className="panel-filter-bar">
          <input className="panel-search" placeholder="Buscar por nombre, hospital o descripción…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="panel-select" value={filterTriage} onChange={(e) => setFilterTriage(e.target.value)}>
            <option value="">Todos los triajes</option>
            <option value="CRITICO">Crítico</option>
            <option value="GRAVE">Grave</option>
            <option value="MODERADO">Moderado</option>
            <option value="LEVE">Leve</option>
          </select>
        </div>

        <div className="panel-table-wrap">
          <table className="panel-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Edad</th>
                <th>Triaje</th>
                <th>Ambulancia</th>
                <th>Hospital</th>
                <th>Estado</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={7} className="panel-table-empty">Cargando…</td></tr>}
              {!loading && filtered.length === 0 && <tr><td colSpan={7} className="panel-table-empty">Sin expedientes registrados</td></tr>}
              {filtered.map((r) => (
                <tr key={r.id} onClick={() => setSelectedId(r.id)} style={{ cursor: 'pointer' }}>
                  <td style={{ fontWeight: 600 }}>{r.fullName ?? <span style={{ color: '#94a3b8' }}>Desconocido</span>}</td>
                  <td>{r.age != null ? r.age : <span style={{ color: '#94a3b8' }}>—</span>}</td>
                  <td><span className={`badge-triage ${r.triageLevel}`}>{TRIAGE_LABELS[r.triageLevel]}</span></td>
                  <td>{r.ambulanceCode ?? <span style={{ color: '#94a3b8' }}>—</span>}</td>
                  <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.hospitalName ?? <span style={{ color: '#94a3b8' }}>—</span>}</td>
                  <td><span className={`badge-status ${r.emergencyStatus}`}>{STATUS_LABELS[r.emergencyStatus ?? ''] ?? r.emergencyStatus}</span></td>
                  <td style={{ fontSize: 12, color: '#64748b' }}>{fmtDateTime(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedId && <PatientDetailModal id={selectedId} onClose={() => setSelectedId(null)} />}
    </>
  );
}
