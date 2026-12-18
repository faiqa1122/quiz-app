import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { TrimLower } from '../../common/trim.decorator';

export class LoginDto {
  @TrimLower()
  @IsEmail()
  @MaxLength(254)
  email: string;

  @IsString()
  @MinLength(1)
  @MaxLength(72)
  password: string;
}
