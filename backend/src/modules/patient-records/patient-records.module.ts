import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller.js';
import { PatientRecordsController } from './patient-records.controller.js';
import { PatientRecordsService } from './patient-records.service.js';

@Module({
  controllers: [PatientRecordsController, DashboardController],
  providers: [PatientRecordsService],
  exports: [PatientRecordsService],
})
export class PatientRecordsModule {}
