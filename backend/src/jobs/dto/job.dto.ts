import { ArrayNotEmpty, IsArray, IsUrl } from 'class-validator';

export class CreateJobDto {
  @IsArray()
  @ArrayNotEmpty({ message: 'urls should not be empty' })
  @IsUrl(
    {},
    { each: true, message: 'Each element of urls should be a valid URL' },
  )
  urls!: string[];
}
