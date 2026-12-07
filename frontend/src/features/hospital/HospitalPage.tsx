import { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  getAllMessages, getActiveDispatches, getHospitals, sendMessage,
  type ActiveDispatch, type CommunicationMessage, type Hospital,
} from '../../services/api';
import {
  getPatientRecordsByHospital, getPatientRecordById,
  type PatientRecord, type PatientRecordDetail, type TriageLevel,
} from '../../services/api-patient';
import { useRecipientEmail } from '../../hooks/useRecipientEmail';

const POLL_INTERVAL_MS = 5000;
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

function fmtEta(s: number) {
  if (s <= 0) return 'Llegando…';
  const m = Math.floor(s / 60), r = s % 60;
  return m > 0 ? `${m}m ${String(r).padStart(2, '0')}s` : `${s}s`;
}
function fmtDateTime(iso: string) {
  return new Date(iso).toLocaleString('es-BO', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function PatientDetailModal({ id, onClose }: { id: string; onClose: () => void }) {
  const [detail, setDetail] = useState<PatientRecordDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPatientRecordById(id)
      .then((d) => { setDetail(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
      onClick={onClose}
    >
      <div
        style={{ background: '#fff', borderRadius: 16, maxWidth: 600, width: '100%', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(15,23,42,.25)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', padding: '18px 22px 14px', borderBottom: '1px solid #e2e8f0' }}>
          <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#1e293b' }}>Expediente del Paciente</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, color: '#94a3b8', cursor: 'pointer' }}>✕</button>
        </div>
        <div style={{ padding: '18px 22px' }}>
          {loading && <p style={{ color: '#94a3b8', textAlign: 'center' }}>Cargando…</p>}
          {!loading && !detail && <p style={{ color: '#94a3b8', textAlign: 'center' }}>No se encontró el expediente</p>}
          {detail && (
            <>
              {([
                ['Nombre', detail.fullName ?? '—'],
                ['Edad', detail.age != null ? `${detail.age} años` : '—'],
                ['Triaje', detail.triageLevel],
                ['Notas clínicas', detail.conditionNotes ?? '—'],
                ['Descripción', detail.emergencyDescription],
                ['Ambulancia', detail.ambulanceCode ?? '—'],
                ['Estado', STATUS_LABELS[detail.emergencyStatus ?? ''] ?? detail.emergencyStatus],
                ['Fecha/hora', fmtDateTime(detail.createdAt)],
              ] as [string, unknown][]).map(([label, value]) => (
                <div key={label} style={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: 8, padding: '9px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}>
                  <span style={{ fontWeight: 600, color: '#64748b' }}>{label}</span>
                  <span style={{ color: '#334155' }}>
                    {label === 'Triaje'
                      ? <span style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, background: detail.triageLevel === 'CRITICO' ? '#fee2e2' : detail.triageLevel === 'GRAVE' ? '#ffedd5' : detail.triageLevel === 'MODERADO' ? '#fef9c3' : '#dcfce7', color: detail.triageLevel === 'CRITICO' ? '#dc2626' : detail.triageLevel === 'GRAVE' ? '#ea580c' : detail.triageLevel === 'MODERADO' ? '#ca8a04' : '#16a34a' }}>{TRIAGE_LABELS[detail.triageLevel as TriageLevel]}</span>
                      : String(value)}
                  </span>
                </div>
              ))}

              {detail.events.length > 0 && (
                <>
                  <p style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '.08em', margin: '18px 0 10px' }}>Línea de tiempo</p>
                  {detail.events.map((ev) => (
                    <div key={ev.id} style={{ display: 'flex', gap: 10, padding: '7px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12 }}>
                      <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#0c9e94', flexShrink: 0, marginTop: 4 }} />
                      <span style={{ color: '#94a3b8', minWidth: 55 }}>{new Date(ev.occurredAt).toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })}</span>
                      <span style={{ color: '#334155' }}>{EVENT_LABELS[ev.eventType] ?? ev.eventType}</span>
                    </div>
                  ))}
                </>
              )}

              {detail.communications.length > 0 && (
                <>
                  <p style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '.08em', margin: '18px 0 10px' }}>Mensajes</p>
                  {detail.communications.map((msg) => (
                    <div key={msg.id} style={{ display: 'flex', gap: 8, padding: '7px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12 }}>
                      <span style={{ fontWeight: 700, minWidth: 70, color: msg.from === 'ambulance' ? '#0c9e94' : '#2563eb' }}>{msg.from === 'ambulance' ? '🚑 Amb.' : '🏥 Hosp.'}</span>
                      <span style={{ flex: 1, color: '#334155' }}>{msg.isAudio ? `🎤 ${msg.text}` : msg.text}</span>
                      <span style={{ color: '#94a3b8', minWidth: 50, textAlign: 'right' }}>{new Date(msg.createdAt).toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })}</span>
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

function HistorialTab({ selectedHospitalId }: { selectedHospitalId: string }) {
  const [records, setRecords] = useState<PatientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const fn = selectedHospitalId
      ? () => getPatientRecordsByHospital(selectedHospitalId)
      : () => Promise.resolve([] as PatientRecord[]);
    fn().then((data) => { setRecords(data); setLoading(false); }).catch(() => setLoading(false));
  }, [selectedHospitalId]);

  if (!selectedHospitalId) {
    return (
      <div style={{ padding: 24, textAlign: 'center', color: '#64748b', fontSize: 14 }}>
        Seleccioná un hospital en el menú de arriba para ver su historial.
      </div>
    );
  }

  if (loading) return <div style={{ padding: 24, textAlign: 'center', color: '#64748b' }}>Cargando historial…</div>;

  if (records.length === 0) {
    return (
      <div style={{ padding: 24, textAlign: 'center', color: '#64748b', fontSize: 14 }}>
        Sin pacientes registrados para este hospital aún.
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ background: '#f8fafc' }}>
            {['Nombre', 'Edad', 'Triaje', 'Ambulancia', 'Estado', 'Fecha'].map((h) => (
              <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '.07em', borderBottom: '1px solid #e2e8f0' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {records.map((r) => (
            <tr
              key={r.id}
              style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer' }}
              onClick={() => setSelectedPatientId(r.id)}
            >
              <td style={{ padding: '10px 12px', fontWeight: 600 }}>{r.fullName ?? <span style={{ color: '#94a3b8' }}>Desconocido</span>}</td>
              <td style={{ padding: '10px 12px' }}>{r.age ?? '—'}</td>
              <td style={{ padding: '10px 12px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, background: r.triageLevel === 'CRITICO' ? '#fee2e2' : r.triageLevel === 'GRAVE' ? '#ffedd5' : r.triageLevel === 'MODERADO' ? '#fef9c3' : '#dcfce7', color: r.triageLevel === 'CRITICO' ? '#dc2626' : r.triageLevel === 'GRAVE' ? '#ea580c' : r.triageLevel === 'MODERADO' ? '#ca8a04' : '#16a34a' }}>
                  {TRIAGE_LABELS[r.triageLevel as TriageLevel]}
                </span>
              </td>
              <td style={{ padding: '10px 12px' }}>{r.ambulanceCode ?? '—'}</td>
              <td style={{ padding: '10px 12px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 700, background: r.emergencyStatus === 'ARRIVED' ? '#dcfce7' : '#dbeafe', color: r.emergencyStatus === 'ARRIVED' ? '#16a34a' : '#2563eb' }}>
                  {STATUS_LABELS[r.emergencyStatus ?? ''] ?? r.emergencyStatus}
                </span>
              </td>
              <td style={{ padding: '10px 12px', fontSize: 12, color: '#64748b' }}>{fmtDateTime(r.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {selectedPatientId && <PatientDetailModal id={selectedPatientId} onClose={() => setSelectedPatientId(null)} />}
    </div>
  );
}

export function HospitalPage() {
  const [recipientEmail, setRecipientEmail] = useRecipientEmail();
  const [ambulances, setAmbulances] = useState<ActiveDispatch[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<CommunicationMessage[]>([]);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [etaMap, setEtaMap] = useState<Map<string, number>>(new Map());
  const dispatchSeenRef = useRef<Map<string, { at: number; initialSecs: number }>>(new Map());
  const prevAmbMsgsRef = useRef<Record<string, number>>({});
  const [activeTab, setActiveTab] = useState<'encurso' | 'historial'>('encurso');
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [selectedHospitalId, setSelectedHospitalId] = useState('');

  const selectedAmb = ambulances.find((a) => a.emergencyId === selectedId) ?? ambulances[0] ?? null;

  useEffect(() => {
    void loadAll();
    getHospitals().then(setHospitals).catch(() => {});
    const interval = setInterval(() => void loadAll(), POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    ambulances.forEach((amb) => {
      if (!dispatchSeenRef.current.has(amb.emergencyId)) {
        dispatchSeenRef.current.set(amb.emergencyId, { at: Date.now(), initialSecs: Math.round(amb.etaPickupMinutes * 60) });
      }
    });
    for (const id of dispatchSeenRef.current.keys()) {
      if (!ambulances.find((a) => a.emergencyId === id)) dispatchSeenRef.current.delete(id);
    }
  }, [ambulances]);

  useEffect(() => {
    if (ambulances.length === 0) { setEtaMap(new Map()); return; }
    const tick = () => {
      const now = Date.now();
      const next = new Map<string, number>();
      for (const [id, info] of dispatchSeenRef.current) {
        next.set(id, Math.max(0, info.initialSecs - Math.round((now - info.at) / 1000)));
      }
      setEtaMap(next);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [ambulances.length]);

  useEffect(() => {
    if (!selectedAmb) return;
    const ambMsgs = messages.filter((m) => m.from === 'ambulance' && m.emergencyId === selectedAmb.emergencyId);
    const prev = prevAmbMsgsRef.current[selectedAmb.emergencyId] ?? 0;
    if (ambMsgs.length > prev && prev > 0) {
      const latest = ambMsgs[ambMsgs.length - 1];
      const code = latest.ambulanceCode ?? selectedAmb.ambulanceCode;
      const preview = latest.text.length > 55 ? latest.text.slice(0, 55) + '…' : latest.text;
      setToast(`📡 ${code}: ${preview}`);
    }
    prevAmbMsgsRef.current[selectedAmb.emergencyId] = ambMsgs.length;
  }, [messages, selectedAmb?.emergencyId]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(id);
  }, [toast]);

  async function loadAll() {
    try {
      const [dispatches, msgs] = await Promise.all([getActiveDispatches(), getAllMessages()]);
      setAmbulances(dispatches);
      setMessages(msgs);
      if (dispatches.length > 0) setSelectedId((prev) => prev ?? dispatches[0].emergencyId);
    } catch { /* silent */ }
  }

  async function sendReply(text: string) {
    if (!text.trim() || !selectedAmb) return;
    setSending(true);
    setError(null);
    try {
      await sendMessage({ emergencyId: selectedAmb.emergencyId, from: 'hospital', text: text.trim(), isAudio: false, recipientEmail: recipientEmail || undefined });
      setReply('');
      void loadAll();
    } catch { setError('No se pudo enviar el mensaje. Intentá de nuevo.'); }
    finally { setSending(false); }
  }

  const visibleMessages = selectedAmb ? messages.filter((m) => m.emergencyId === selectedAmb.emergencyId) : [];

  return (
    <div className="app-shell dispatch-shell">
      {toast && (
        <div className="toast-notification" role="alert">
          {toast}
          <button className="toast-close" onClick={() => setToast(null)} aria-label="Cerrar">×</button>
        </div>
      )}
      <header className="topbar">
        <a className="brand" href="/" aria-label="EmergIA inicio">
          <span className="brand-mark">✚</span>
          <span>EmergIA<span>Hospital</span></span>
        </a>
        <nav className="page-nav" aria-label="Vistas">
          <NavLink to="/dispatch" className={({ isActive }) => `page-tab${isActive ? ' page-tab--active' : ''}`}>Despacho</NavLink>
          <NavLink to="/ambulance" className={({ isActive }) => `page-tab${isActive ? ' page-tab--active' : ''}`}>Ambulancia</NavLink>
          <NavLink to="/hospital" className={({ isActive }) => `page-tab${isActive ? ' page-tab--active' : ''}`}>Hospital</NavLink>
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <select
            value={selectedHospitalId}
            onChange={(e) => setSelectedHospitalId(e.target.value)}
            style={{ padding: '5px 10px', border: '1px solid #dce7ed', borderRadius: 8, fontSize: 12, color: '#16324f', background: '#fff', maxWidth: 180 }}
            aria-label="Seleccionar hospital"
          >
            <option value="">Todos los hospitales</option>
            {hospitals.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
          <span className="screen-city">Santa Cruz</span>
        </div>
      </header>

      {/* Tab switcher */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid #dce7ed', background: '#fff', padding: '0 18px' }}>
        <button
          type="button"
          onClick={() => setActiveTab('encurso')}
          style={{ padding: '10px 18px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700, color: activeTab === 'encurso' ? '#0c9e94' : '#6d8192', borderBottom: activeTab === 'encurso' ? '2px solid #0c9e94' : '2px solid transparent' }}
        >
          🚑 En Curso {ambulances.length > 0 && <span style={{ background: '#0c9e94', color: '#fff', borderRadius: 99, padding: '1px 7px', fontSize: 11, marginLeft: 4 }}>{ambulances.length}</span>}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('historial')}
          style={{ padding: '10px 18px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700, color: activeTab === 'historial' ? '#0c9e94' : '#6d8192', borderBottom: activeTab === 'historial' ? '2px solid #0c9e94' : '2px solid transparent' }}
        >
          📋 Historial de Pacientes
        </button>
      </div>

      {activeTab === 'historial' ? (
        <main style={{ flex: 1, overflowY: 'auto', background: '#f5f8f9' }}>
          <div style={{ maxWidth: 1100, margin: '24px auto', padding: '0 20px' }}>
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#1e293b' }}>
                  {selectedHospitalId ? hospitals.find((h) => h.id === selectedHospitalId)?.name ?? 'Hospital' : 'Todos los Hospitales'}
                </h2>
                {!selectedHospitalId && (
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>Seleccioná un hospital para filtrar</span>
                )}
              </div>
              <HistorialTab selectedHospitalId={selectedHospitalId} />
            </div>
          </div>
        </main>
      ) : (
        <main className="hospital-main">
          <aside className="hospital-sidebar">
            <p className="eyebrow sidebar-eyebrow">Notificaciones</p>
            <p className="demo-note" style={{ fontSize: '.75rem', marginBottom: '.4rem' }}>Correo de este dispositivo para recibir alertas.</p>
            <input
              type="email"
              className="notify-email-input"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="tu@correo.com"
              aria-label="Email de notificación"
              autoComplete="email"
            />
            <p className="eyebrow sidebar-eyebrow" style={{ marginTop: '1rem' }}>Ambulancias en camino</p>
            {ambulances.length === 0 ? (
              <p className="demo-note" style={{ fontSize: '.8rem', marginTop: '.5rem' }}>Sin ambulancias activas.</p>
            ) : (
              ambulances.map((amb) => (
                <button
                  key={amb.emergencyId}
                  type="button"
                  className={`amb-list-item${selectedAmb?.emergencyId === amb.emergencyId ? ' amb-list-item--selected' : ''}`}
                  onClick={() => setSelectedId(amb.emergencyId)}
                >
                  <div className="amb-list-top">
                    <strong>{amb.ambulanceCode}</strong>
                    <span className={`badge badge-green eta-countdown${(etaMap.get(amb.emergencyId) ?? 1) === 0 ? ' eta-arriving' : ''}`}>
                      {fmtEta(etaMap.get(amb.emergencyId) ?? Math.round(amb.etaPickupMinutes * 60))}
                    </span>
                  </div>
                  <p className="amb-condition">{amb.emergencyDescription}</p>
                  <span className="amb-phase-label">En camino</span>
                </button>
              ))
            )}
          </aside>

          <section className="hospital-detail">
            {selectedAmb ? (
              <>
                <div className="card hosp-card">
                  <div className="section-heading">
                    <div>
                      <p className="eyebrow">Ambulancia seleccionada</p>
                      <h2>{selectedAmb.ambulanceCode}</h2>
                    </div>
                    <span className={`badge badge-green eta-countdown${(etaMap.get(selectedAmb.emergencyId) ?? 1) === 0 ? ' eta-arriving' : ''}`}>
                      {fmtEta(etaMap.get(selectedAmb.emergencyId) ?? Math.round(selectedAmb.etaPickupMinutes * 60))} ETA
                    </span>
                  </div>
                  <p className="demo-note">Condición del paciente: {selectedAmb.emergencyDescription}</p>
                  <p className="demo-note" style={{ fontSize: '.75rem', color: 'var(--muted)' }}>Destino: {selectedAmb.hospitalName}</p>
                  <div className="quick-actions">
                    <button type="button" className="button button-secondary" disabled={sending} onClick={() => void sendReply('Sala lista para recibir.')}>Sala lista</button>
                    <button type="button" className="button button-secondary" disabled={sending} onClick={() => void sendReply('En preparación, esperen un momento.')}>En preparación</button>
                    <button type="button" className="button button-secondary" disabled={sending} onClick={() => void sendReply('Confirmado. Los esperamos.')}>Confirmado</button>
                  </div>
                </div>

                <div className="card hosp-card comm-panel">
                  <p className="eyebrow">Comunicación</p>
                  <h2>Log de mensajes</h2>
                  {error && <div className="error-banner" role="alert">{error}</div>}
                  {visibleMessages.length === 0 ? (
                    <p className="demo-note">Sin mensajes aún para esta ambulancia.</p>
                  ) : (
                    <ul className="comm-list">
                      {visibleMessages.map((m) => (
                        <li key={m.id} className={`comm-item comm-item--${m.from}`}>
                          <span className="comm-time">
                            {new Date(m.createdAt).toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })}
                            {' · '}{m.from === 'ambulance' ? (m.ambulanceCode ?? selectedAmb.ambulanceCode) : 'Hospital'}
                            {m.isAudio ? ' 🎙️' : ''}
                          </span>
                          <p>{m.text}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="comm-reply">
                    <textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder="Escribí un mensaje para la ambulancia…"
                      rows={2}
                      onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void sendReply(reply); } }}
                    />
                    <button type="button" className="button button-primary" disabled={!reply.trim() || sending} onClick={() => void sendReply(reply)}>
                      <span>📤</span>Enviar
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="card hosp-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 200 }}>
                <p className="demo-note" style={{ textAlign: 'center' }}>
                  Sin despacho activo.<br />
                  <span style={{ fontSize: '.8rem', color: 'var(--muted)' }}>Las ambulancias aparecerán aquí cuando se despache una emergencia.</span>
                </p>
              </div>
            )}
          </section>
        </main>
      )}
    </div>
  );
}
