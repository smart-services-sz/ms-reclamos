import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

class TrackingCodeDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  @Matches(/^REC-[A-Z0-9]+$/i, { message: 'codigo de seguimiento no valido' })
  codigoSeguimiento!: string;
}

export class PublicTrackingDto extends TrackingCodeDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(254)
  @Matches(
    /^(?:[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}|(?=(?:\D*\d){8,15}\D*$)\+?[\d\s().-]{8,25})$/i,
    { message: 'contacto debe ser un correo o telefono valido' },
  )
  contacto!: string;
}

export class WhatsappTrackingDto extends TrackingCodeDto {
  @IsString()
  @Matches(/^whatsapp:phone:\d{8,15}$/, {
    message: 'contactKey debe ser un telefono canonico de WhatsApp',
  })
  contactKey!: string;
}
