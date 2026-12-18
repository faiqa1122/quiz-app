import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class AnswerDto {
  @IsString()
  @MaxLength(50)
  questionId: string;

  @IsInt()
  @Min(0)
  @Max(3)
  selectedIndex: number;
}

export class SubmitAttemptDto {
  @IsString()
  @MaxLength(50)
  quizId: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => AnswerDto)
  answers: AnswerDto[];
}
