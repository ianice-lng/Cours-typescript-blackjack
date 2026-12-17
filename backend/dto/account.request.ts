import { IsString, Length } from 'class-validator'

export class CredentialsDto {
  @IsString()
  @Length(3, 20)
  username!: string

  @IsString()
  @Length(4, 72)
  password!: string
}
