import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { ScraperService } from './scraper.service';
import { ExtractApisDto } from './dto/extract-apis.dto';
import { ExtractionResult } from './interfaces/api-endpoint.interface';

@ApiTags('Scraper')
@Controller('scraper')
export class ScraperController {
  constructor(private readonly scraperService: ScraperService) {}

  @Post('extract-apis')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Extract API endpoints from a webpage',
    description:
      'Analyzes a webpage and its JavaScript files to discover API endpoints using AI-powered code analysis.',
  })
  @ApiBody({ type: ExtractApisDto })
  @ApiResponse({
    status: 200,
    description: 'Successfully extracted API endpoints',
    schema: {
      type: 'object',
      properties: {
        sourceUrl: { type: 'string', example: 'https://example.com' },
        endpoints: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              method: {
                type: 'string',
                enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
              },
              url: { type: 'string', example: '/api/v1/users' },
              headers: {
                type: 'object',
                additionalProperties: { type: 'string' },
              },
              bodySchema: { type: 'object' },
              description: { type: 'string' },
            },
          },
        },
        extractedAt: { type: 'string', format: 'date-time' },
        javascriptFilesAnalyzed: { type: 'number' },
        metadata: {
          type: 'object',
          properties: {
            baseUrl: { type: 'string' },
            apiVersion: { type: 'string' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid URL or request parameters',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error during extraction',
  })
  async extractApis(@Body() dto: ExtractApisDto): Promise<ExtractionResult> {
    return this.scraperService.extractApis(dto.url, dto.maxDepth);
  }
}
