import type { CommunicationMessage, Emergency } from './api';

const apiUrl = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/$/, '');

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, { headers: { 'Content-Type': 'application/json' }, ...init });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message ?? `La API respondió ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export type TriageLevel = 'CRITICO' | 'GRAVE' | 'MODERADO' | 'LEVE';

export interface PatientRecord {
  id: string;
  emergencyId: string;
  fullName: string | null;
  age: number | null;
  triageLevel: TriageLevel;
  conditionNotes: string | null;
  createdAt: string;
  updatedAt: string;
  emergencyDescription: string | null;
  emergencyStatus: string | null;
  emergencyLatitude: number | null;
  emergencyLongitude: number | null;
  hospitalName: string | null;
  hospitalId: string | null;
  ambulanceCode: string | null;
}

export interface PatientRecordDetail extends PatientRecord {
  communications: CommunicationMessage[];
  events: Array<{ id: string; eventType: string; payload: Record<string, unknown>; occurredAt: string }>;
}

export interface DashboardStats {
  emergenciesToday: number;
  totalEmergencies: number;
  ambulanciasDisponibles: number;
  totalAmbulances: number;
  totalPacientes: number;
  avgEtaMinutes: number;
  triageDistribution: Record<TriageLevel, number>;
  recentActivity: Array<{
    emergencyId: string;
    patientName: string | null;
    triageLevel: TriageLevel | null;
    ambulanceCode: string | null;
    hospitalName: string | null;
    status: string;
    createdAt: string;
  }>;
}

export interface AmbulanceRecord {
  id: string;
  code: string;
  status: string;
  latitude: number;
  longitude: number;
  baseFare: number;
  farePerKm: number;
  currentHospitalId: string | null;
}

export function createEmergencyWithPatient(
  input: Pick<Emergency, 'description' | 'latitude' | 'longitude'> & {
    patientName?: string;
    patientAge?: number;
    triageLevel?: TriageLevel;
    conditionNotes?: string;
  },
): Promise<Emergency> {
  return request<Emergency>('/emergencies', { method: 'POST', body: JSON.stringify(input) });
}

export function getPatientRecords(): Promise<PatientRecord[]> {
  return request<PatientRecord[]>('/patient-records');
}

export function getPatientRecordsByHospital(hospitalId: string): Promise<PatientRecord[]> {
  return request<PatientRecord[]>(`/patient-records/hospital/${hospitalId}`);
}

export function getPatientRecordById(id: string): Promise<PatientRecordDetail> {
  return request<PatientRecordDetail>(`/patient-records/${id}`);
}

export function getDashboardStats(): Promise<DashboardStats> {
  return request<DashboardStats>('/dashboard/stats');
}

export function getAmbulances(): Promise<AmbulanceRecord[]> {
  return request<AmbulanceRecord[]>('/ambulances');
}
