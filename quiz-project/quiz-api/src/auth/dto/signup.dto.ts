import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { Trim, TrimLower } from '../../common/trim.decorator';

export class SignupDto {
  @Trim()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name: string;

  @TrimLower()
  @IsEmail()
  @MaxLength(254)
  email: string;

  // bcrypt sirf pehle 72 characters dekhta hai, isliye wahi limit
  @IsString()
  @MinLength(8, { message: 'Password must contain at least 8 characters' })
  @MaxLength(72)
  password: string;
}
