import { useEffect, useState } from 'react';
import { getHospitals, type Hospital } from '../../services/api';
import { getPatientRecords, type PatientRecord } from '../../services/api-patient';

export function PanelHospitales() {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { void load(); }, []);

  async function load() {
    try {
      const [hospsResult, patsResult] = await Promise.allSettled([getHospitals(), getPatientRecords()]);
      if (hospsResult.status === 'fulfilled') setHospitals(hospsResult.value);
      if (patsResult.status === 'fulfilled') setPatients(patsResult.value);
    } finally {
      setLoading(false);
    }
  }

  const patientsByHospital = patients.reduce<Record<string, number>>((acc, p) => {
    if (p.hospitalId) acc[p.hospitalId] = (acc[p.hospitalId] ?? 0) + 1;
    return acc;
  }, {});

  const filtered = hospitals.filter((h) =>
    !search || h.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <div className="panel-topbar">
        <h1 className="panel-page-title">Hospitales</h1>
        <span style={{ fontSize: 12, color: '#64748b' }}>{hospitals.length} hospitales registrados</span>
      </div>
      <div className="panel-content">
        <div className="panel-filter-bar">
          <input
            className="panel-search"
            placeholder="Buscar hospital…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="panel-table-wrap">
          <table className="panel-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Hospital</th>
                <th>Pacientes recibidos</th>
                <th>Coordenadas</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={4} className="panel-table-empty">Cargando…</td></tr>}
              {!loading && filtered.map((h, i) => (
                <tr key={h.id}>
                  <td style={{ color: '#94a3b8', fontSize: 12 }}>{i + 1}</td>
                  <td style={{ fontWeight: 600 }}>🏥 {h.name}</td>
                  <td>
                    {patientsByHospital[h.id]
                      ? <span style={{ fontWeight: 700, color: '#0c9e94' }}>{patientsByHospital[h.id]}</span>
                      : <span style={{ color: '#94a3b8' }}>0</span>}
                  </td>
                  <td style={{ fontSize: 12, color: '#64748b', fontFamily: 'monospace' }}>
                    {h.latitude.toFixed(4)}, {h.longitude.toFixed(4)}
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
