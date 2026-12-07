import { useState, type FormEvent } from 'react';
import type { GeoPoint } from '../map/map-utils';
import type { TriageLevel } from '../../services/api-patient';

export interface PatientFormData {
  patientName: string;
  patientAge: string;
  triageLevel: TriageLevel;
  conditionNotes: string;
}

interface EmergencyFormProps {
  loading: boolean;
  location: GeoPoint;
  locationMode: 'simulated' | 'map' | 'current' | 'loading' | 'error';
  onLocate: () => void;
  onSubmit: (description: string, patient?: PatientFormData) => void;
}

export function EmergencyForm({ loading, location, locationMode, onLocate, onSubmit }: EmergencyFormProps) {
  const [showPatient, setShowPatient] = useState(false);
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [triageLevel, setTriageLevel] = useState<TriageLevel>('MODERADO');
  const [conditionNotes, setConditionNotes] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const description = String(form.get('description') ?? 'Accidente simulado');
    const patient: PatientFormData | undefined = showPatient ? { patientName, patientAge, triageLevel, conditionNotes } : undefined;
    onSubmit(description, patient);
  }

  const locationLabel =
    locationMode === 'map' ? 'Ubicación elegida en el mapa' :
    locationMode === 'current' ? 'Tu ubicación actual' :
    locationMode === 'loading' ? 'Obteniendo ubicación…' :
    'Ubicación simulada';

  return (
    <form className="emergency-form" onSubmit={handleSubmit}>
      <h2>Ubicación del incidente</h2>
      <div className="location-chip">
        <div>
          <strong>{locationLabel}</strong>
          <small>{location.latitude.toFixed(3)}, {location.longitude.toFixed(3)}</small>
        </div>
        <button className="button button-location" type="button" onClick={onLocate} disabled={loading || locationMode === 'loading'}>
          Usar mi ubicación
        </button>
      </div>

      <label htmlFor="description">Descripción del incidente</label>
      <textarea id="description" name="description" defaultValue="Accidente de tránsito en Santa Cruz" rows={2} />

      {/* Collapsible patient section */}
      <button
        type="button"
        onClick={() => setShowPatient(!showPatient)}
        style={{
          display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: '1px dashed #bcd0d9',
          borderRadius: 8, padding: '7px 12px', cursor: 'pointer', fontSize: 13, color: '#16324f',
          marginTop: 8, width: '100%',
        }}
      >
        <span style={{ transition: 'transform .2s', display: 'inline-block', transform: showPatient ? 'rotate(90deg)' : 'none' }}>▶</span>
        {showPatient ? 'Ocultar datos del paciente' : '+ Agregar datos del paciente (opcional)'}
      </button>

      {showPatient && (
        <div style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: '14px 14px 8px', marginTop: 6, background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>Nombre</label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Nombre del paciente"
                style={{ width: '100%', padding: '7px 10px', border: '1px solid #dce7ed', borderRadius: 7, fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>Edad aproximada</label>
              <input
                type="number"
                min={0}
                max={120}
                value={patientAge}
                onChange={(e) => setPatientAge(e.target.value)}
                placeholder="Ej: 35"
                style={{ width: '100%', padding: '7px 10px', border: '1px solid #dce7ed', borderRadius: 7, fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>Nivel de triaje</label>
            <select
              value={triageLevel}
              onChange={(e) => setTriageLevel(e.target.value as TriageLevel)}
              style={{ width: '100%', padding: '7px 10px', border: '1px solid #dce7ed', borderRadius: 7, fontSize: 13 }}
            >
              <option value="LEVE">🟢 Leve</option>
              <option value="MODERADO">🟡 Moderado</option>
              <option value="GRAVE">🟠 Grave</option>
              <option value="CRITICO">🔴 Crítico</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>Notas clínicas iniciales</label>
            <textarea
              value={conditionNotes}
              onChange={(e) => setConditionNotes(e.target.value)}
              placeholder="Ej: Politraumatismo, consciente, sangrado en extremidades…"
              rows={2}
              style={{ width: '100%', padding: '7px 10px', border: '1px solid #dce7ed', borderRadius: 7, fontSize: 13, resize: 'vertical', boxSizing: 'border-box' }}
            />
          </div>
        </div>
      )}

      <button className="button button-primary" type="submit" disabled={loading || locationMode === 'loading'}>
        {loading ? 'Calculando…' : 'Simular accidente'}
      </button>
    </form>
  );
}
