import { Controller, Get } from '@nestjs/common';
import { PatientRecordsService } from './patient-records.service.js';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly patientRecordsService: PatientRecordsService) {}

  @Get('stats')
  getStats() {
    return this.patientRecordsService.getDashboardStats();
  }
}
