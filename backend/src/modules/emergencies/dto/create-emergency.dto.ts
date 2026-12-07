import { Type } from 'class-transformer';
import { IsIn, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import type { TriageLevel } from '../../../database/in-memory-store.js';

export class CreateEmergencyDto {
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  description!: string;

  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude!: number;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  patientName?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(120)
  patientAge?: number;

  @IsOptional()
  @IsIn(['CRITICO', 'GRAVE', 'MODERADO', 'LEVE'])
  triageLevel?: TriageLevel;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  conditionNotes?: string;
}
