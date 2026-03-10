import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { HomicidePointsService } from './homicide-points.service';
import { CreateHomicidePointDto } from './dto/create-homicide-point.dto';
import { UpdateHomicidePointDto } from './dto/update-homicide-point.dto';
import { HomicidePoint } from './interfaces/homicide-point.interface';

@ApiTags('homicide-points')
@Controller('homicide-points')
export class HomicidePointsController {
  constructor(private readonly homicidePointsService: HomicidePointsService) {}

  @Get()
  @ApiOperation({ summary: 'List all admin-created homicide points' })
  @ApiResponse({ status: 200, description: 'Returns all homicide points' })
  async findAll(): Promise<HomicidePoint[]> {
    return this.homicidePointsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a homicide point by ID' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'UUID of the homicide point',
  })
  @ApiResponse({ status: 200, description: 'Returns the homicide point' })
  @ApiResponse({ status: 404, description: 'Homicide point not found' })
  async findOne(@Param('id') id: string): Promise<HomicidePoint> {
    return this.homicidePointsService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new homicide point' })
  @ApiResponse({
    status: 201,
    description: 'Homicide point created successfully',
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async create(@Body() dto: CreateHomicidePointDto): Promise<HomicidePoint> {
    return this.homicidePointsService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing homicide point' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'UUID of the homicide point',
  })
  @ApiResponse({
    status: 200,
    description: 'Homicide point updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Homicide point not found' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateHomicidePointDto,
  ): Promise<HomicidePoint> {
    return this.homicidePointsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a homicide point' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'UUID of the homicide point',
  })
  @ApiResponse({
    status: 204,
    description: 'Homicide point deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Homicide point not found' })
  async remove(@Param('id') id: string): Promise<void> {
    return this.homicidePointsService.remove(id);
  }
}
