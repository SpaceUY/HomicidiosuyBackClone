import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsNumber,
  IsIn,
  IsOptional,
  IsUrl,
  Min,
  Max,
} from 'class-validator';

export enum Gender {
  HOMBRE = 'Hombre',
  MUJER = 'Mujer',
  OTRO = 'Otro',
}

export enum Weapon {
  ARMA_DE_FUEGO = 'Arma de Fuego',
  ARMA_BLANCA = 'Arma Blanca',
  OBJETO = 'Objeto',
  OTRAS = 'Otras',
  DESCONOCIDO = 'Desconocido',
}

export class CreateHomicidePointDto {
  @ApiProperty({ description: 'Department name', example: 'Montevideo' })
  @IsString()
  @IsNotEmpty()
  department: string;

  @ApiProperty({ description: 'Street address', example: 'Av. 18 de Julio 1234' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ description: 'Date in dd/mm/yyyy format', example: '15/03/2026' })
  @IsString()
  @IsNotEmpty()
  date: string;

  @ApiProperty({ enum: Gender, enumName: 'Gender', example: Gender.HOMBRE })
  @IsIn(Object.values(Gender))
  gender: string;

  @ApiProperty({ description: 'Age of the victim', example: 35, minimum: 0, maximum: 120 })
  @IsInt()
  @Min(0)
  @Max(120)
  age: number;

  @ApiProperty({ enum: Weapon, enumName: 'Weapon', example: Weapon.ARMA_DE_FUEGO })
  @IsIn(Object.values(Weapon))
  weapon: string;

  @ApiPropertyOptional({ description: 'Source URL', example: 'https://example.com/news/123' })
  @IsOptional()
  @IsUrl()
  sourceUrl?: string;

  @ApiPropertyOptional({ description: 'Additional description', example: 'Occurred near the park' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Latitude', example: -34.9011 })
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat: number;

  @ApiProperty({ description: 'Longitude', example: -56.1645 })
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng: number;
}
