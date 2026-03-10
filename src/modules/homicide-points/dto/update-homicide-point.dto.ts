import { PartialType } from '@nestjs/swagger';
import { CreateHomicidePointDto } from './create-homicide-point.dto';

export class UpdateHomicidePointDto extends PartialType(CreateHomicidePointDto) {}
