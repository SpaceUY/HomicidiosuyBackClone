import { IsUrl, IsOptional, IsInt, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ExtractApisDto {
  @ApiProperty({
    description: 'The URL of the webpage to analyze for API endpoints',
    example: 'https://example.com',
  })
  @IsUrl({ require_tld: false })
  url: string;

  @ApiPropertyOptional({
    description: 'Maximum depth for following JavaScript imports (default: 2)',
    minimum: 1,
    maximum: 5,
    default: 2,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  maxDepth?: number = 2;
}
