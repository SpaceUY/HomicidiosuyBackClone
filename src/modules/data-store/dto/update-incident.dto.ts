import { IsOptional, IsNumber, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateIncidentDto {
  @ApiPropertyOptional({ example: -34.9011 })
  @IsOptional()
  @IsNumber()
  lat?: number;

  @ApiPropertyOptional({ example: -56.1645 })
  @IsOptional()
  @IsNumber()
  lon?: number;

  @ApiPropertyOptional({ example: 'Montevideo' })
  @IsOptional()
  @IsString()
  dept?: string;

  @ApiPropertyOptional({ example: 'Av. 18 de Julio 1234' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: '2025-01-15' })
  @IsOptional()
  @IsString()
  date?: string;

  @ApiPropertyOptional({ example: 'Homicidio en vía pública' })
  @IsOptional()
  @IsString()
  desc?: string;

  @ApiPropertyOptional({ example: 'El País' })
  @IsOptional()
  @IsString()
  source?: string;

  @ApiPropertyOptional({ example: 'M' })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiPropertyOptional({ example: 35 })
  @IsOptional()
  age?: string | number;

  @ApiPropertyOptional({ example: 'Arma de fuego' })
  @IsOptional()
  @IsString()
  weapon?: string;
}
