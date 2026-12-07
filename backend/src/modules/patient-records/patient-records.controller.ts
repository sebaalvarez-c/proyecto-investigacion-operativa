import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CreatePatientRecordDto } from './dto/create-patient-record.dto.js';
import { PatientRecordsService } from './patient-records.service.js';

@Controller('patient-records')
export class PatientRecordsController {
  constructor(private readonly service: PatientRecordsService) {}

  @Post()
  create(@Body() dto: CreatePatientRecordDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get('hospital/:hospitalId')
  findByHospital(@Param('hospitalId') hospitalId: string) {
    return this.service.findByHospital(hospitalId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }
}
