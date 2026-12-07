import { IsIn, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator';
import type { TriageLevel } from '../../../database/in-memory-store.js';

export class CreatePatientRecordDto {
  @IsUUID()
  emergencyId!: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  fullName?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(120)
  age?: number;

  @IsIn(['CRITICO', 'GRAVE', 'MODERADO', 'LEVE'])
  triageLevel!: TriageLevel;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  conditionNotes?: string;
}
