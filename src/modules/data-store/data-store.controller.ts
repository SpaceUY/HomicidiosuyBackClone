import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { DataStoreService } from './data-store.service';
import { UpdateIncidentDto } from './dto/update-incident.dto';
import { UpdateGeoFeatureDto } from './dto/update-geojson-feature.dto';

@ApiTags('data-store')
@Controller('data-store')
export class DataStoreController {
  constructor(private readonly dataStoreService: DataStoreService) {}

  @Post('sync')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Download all datasets from external API and store locally' })
  syncAll() {
    return this.dataStoreService.syncAll();
  }

  @Post('sync/:dataset')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Download a specific dataset from external API' })
  @ApiParam({ name: 'dataset', example: 'current', enum: ['current', 'historical-2025', 'departments', 'barrios'] })
  syncOne(@Param('dataset') dataset: string) {
    return this.dataStoreService.syncOne(dataset);
  }

  @Get(':dataset')
  @ApiOperation({ summary: 'Get a locally stored dataset' })
  @ApiParam({ name: 'dataset', example: 'current', enum: ['current', 'historical-2025', 'departments', 'barrios'] })
  getDataset(@Param('dataset') dataset: string) {
    return this.dataStoreService.read(dataset);
  }

  @Patch(':dataset/incidents/:id')
  @ApiOperation({ summary: 'Update a specific incident in a homicide dataset' })
  @ApiParam({ name: 'dataset', enum: ['current', 'historical-2025'] })
  @ApiParam({ name: 'id', type: Number })
  updateIncident(
    @Param('dataset') dataset: string,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateIncidentDto,
  ) {
    return this.dataStoreService.updateIncident(dataset, id, dto);
  }

  @Delete(':dataset/incidents/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a specific incident from a homicide dataset' })
  @ApiParam({ name: 'dataset', enum: ['current', 'historical-2025'] })
  @ApiParam({ name: 'id', type: Number })
  deleteIncident(
    @Param('dataset') dataset: string,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.dataStoreService.deleteIncident(dataset, id);
  }

  @Patch(':dataset/features/:index')
  @ApiOperation({ summary: 'Update a GeoJSON feature by array index' })
  @ApiParam({ name: 'dataset', enum: ['departments', 'barrios'] })
  @ApiParam({ name: 'index', type: Number })
  updateFeature(
    @Param('dataset') dataset: string,
    @Param('index', ParseIntPipe) index: number,
    @Body() dto: UpdateGeoFeatureDto,
  ) {
    return this.dataStoreService.updateFeature(dataset, index, dto);
  }
}
