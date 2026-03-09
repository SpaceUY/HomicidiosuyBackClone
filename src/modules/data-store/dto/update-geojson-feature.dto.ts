import { IsOptional, IsObject } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateGeoFeatureDto {
  @ApiPropertyOptional({
    description: 'Properties to merge into the feature',
    example: { name: 'Montevideo', code: 'MVD' },
  })
  @IsOptional()
  @IsObject()
  properties?: Record<string, unknown>;

  @ApiPropertyOptional({
    description: 'Replace the feature geometry entirely',
    example: { type: 'Polygon', coordinates: [[[0, 0]]] },
  })
  @IsOptional()
  @IsObject()
  geometry?: {
    type: string;
    coordinates: number[][][] | number[][][][];
  };
}
