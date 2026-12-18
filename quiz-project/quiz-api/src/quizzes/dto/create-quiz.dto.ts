import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Trim } from '../../common/trim.decorator';

export class QuestionDto {
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  text: string;

  // Bilkul 4 options
  @IsArray()
  @ArrayMinSize(4)
  @ArrayMaxSize(4)
  @Trim()
  @IsString({ each: true })
  @MinLength(1, { each: true })
  @MaxLength(200, { each: true })
  options: string[];

  // Sahi option ka number: 0, 1, 2 ya 3
  @IsInt()
  @Min(0)
  @Max(3)
  correctIndex: number;
}

export class CreateQuizDto {
  @Trim()
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  title: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => QuestionDto)
  questions: QuestionDto[];
}
