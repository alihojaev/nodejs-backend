import { IsNumber, IsOptional, IsString, MinLength, IsUUID } from 'class-validator';

export class ExampleDictDto {
  @IsOptional()
  @IsUUID()
  id?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  amount?: number;
}


