import { Injectable, NotFoundException } from '@nestjs/common';
import { PatientRecordRepository } from '../../database/in-memory.repositories.js';
import { InMemoryStore } from '../../database/in-memory-store.js';
import type { CreatePatientRecordDto } from './dto/create-patient-record.dto.js';

@Injectable()
export class PatientRecordsService {
  constructor(
    private readonly repo: PatientRecordRepository,
    private readonly store: InMemoryStore,
  ) {}

  create(dto: CreatePatientRecordDto) {
    return this.repo.create({
      emergencyId: dto.emergencyId,
      fullName: dto.fullName ?? null,
      age: dto.age ?? null,
      triageLevel: dto.triageLevel,
      conditionNotes: dto.conditionNotes ?? null,
    });
  }

  findAll() {
    return this.repo.listAll().map((p) => this.enrich(p));
  }

  findByHospital(hospitalId: string) {
    return this.repo.listByHospital(hospitalId).map((p) => this.enrich(p));
  }

  findOne(id: string) {
    const record = this.repo.findById(id);
    if (!record) throw new NotFoundException(`Expediente de paciente ${id} no encontrado`);
    const communications = this.store.communications
      .filter((c) => c.emergencyId === record.emergencyId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    const events = this.store.dispatchEvents
      .filter((e) => e.emergencyId === record.emergencyId)
      .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt));
    return { ...this.enrich(record), communications, events };
  }

  getDashboardStats() {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();

    const emergenciesToday = this.store.emergencies.filter((e) => e.createdAt >= todayStart).length;
    const available = this.store.ambulances.filter((a) => a.status === 'AVAILABLE').length;
    const totalAmbulances = this.store.ambulances.length;

    const triageCount = { CRITICO: 0, GRAVE: 0, MODERADO: 0, LEVE: 0 };
    for (const p of this.store.patientRecords) {
      triageCount[p.triageLevel] = (triageCount[p.triageLevel] ?? 0) + 1;
    }

    const dispatched = this.store.emergencies.filter((e) => e.status !== 'PENDING' && e.status !== 'CANCELLED');
    const avgEtaMinutes = dispatched.length > 0
      ? Math.round(
          dispatched
            .map((e) => {
              const route = this.store.routes.find((r) => r.emergencyId === e.id);
              return route?.estimatedMinutes ?? 0;
            })
            .reduce((sum, v) => sum + v, 0) / dispatched.length,
        )
      : 0;

    const recentActivity = this.store.emergencies
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 20)
      .map((e) => {
        const patient = this.store.patientRecords.find((p) => p.emergencyId === e.id);
        const hospital = this.store.hospitals.find((h) => h.id === e.assignedHospitalId);
        const ambulance = this.store.ambulances.find((a) => a.id === e.assignedAmbulanceId);
        return {
          emergencyId: e.id,
          patientName: patient?.fullName ?? null,
          triageLevel: patient?.triageLevel ?? null,
          ambulanceCode: ambulance?.code ?? null,
          hospitalName: hospital?.name ?? null,
          status: e.status,
          createdAt: e.createdAt,
        };
      });

    return {
      emergenciesToday,
      totalEmergencies: this.store.emergencies.length,
      ambulanciasDisponibles: available,
      totalAmbulances,
      totalPacientes: this.store.patientRecords.length,
      avgEtaMinutes,
      triageDistribution: triageCount,
      recentActivity,
    };
  }

  private enrich(p: ReturnType<PatientRecordRepository['findById']> & object) {
    const emergency = this.store.emergencies.find((e) => e.id === p.emergencyId);
    const hospital = this.store.hospitals.find((h) => h.id === emergency?.assignedHospitalId);
    const ambulance = this.store.ambulances.find((a) => a.id === emergency?.assignedAmbulanceId);
    return {
      ...p,
      emergencyDescription: emergency?.description ?? null,
      emergencyStatus: emergency?.status ?? null,
      emergencyLatitude: emergency?.latitude ?? null,
      emergencyLongitude: emergency?.longitude ?? null,
      hospitalName: hospital?.name ?? null,
      hospitalId: hospital?.id ?? null,
      ambulanceCode: ambulance?.code ?? null,
    };
  }
}
