import { IsNotEmpty, IsUrl } from 'class-validator';

export class ExtractMenuDto {
  @IsUrl()
  @IsNotEmpty()
  url: string;
}
