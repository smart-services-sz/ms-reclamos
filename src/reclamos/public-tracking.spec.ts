import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WhatsappTrackingDto } from './dto/public-tracking.dto';
import { ReclamosService } from './reclamos.service';

describe('ReclamosService public tracking', () => {
  let prisma: {
    reclamo: { findFirst: jest.Mock };
  };
  let service: ReclamosService;

  beforeEach(() => {
    prisma = {
      reclamo: { findFirst: jest.fn() },
    };
    service = new ReclamosService(
      prisma as unknown as PrismaService,
      {} as never,
    );
  });

  it('requires the supplied phone to match the tracking code contact', async () => {
    prisma.reclamo.findFirst.mockResolvedValue({
      codigoSeguimiento: 'REC-ABC123',
      estado: 'en_proceso',
      categoria: 'alumbrado',
      actualizadoEn: new Date('2026-10-14T12:00:00.000Z'),
    });

    await expect(
      service.publicTracking({
        codigoSeguimiento: 'REC-ABC123',
        contacto: '+54 9 341 555 1234',
      }),
    ).resolves.toEqual({
      status: 'ok',
      data: {
        trackingCode: 'REC-ABC123',
        status: 'en_proceso',
        category: 'alumbrado',
        updatedAt: '2026-10-14T12:00:00.000Z',
      },
    });

    expect(prisma.reclamo.findFirst).toHaveBeenCalledWith({
      where: {
        codigoSeguimiento: 'REC-ABC123',
        OR: [{ contactKey: { endsWith: ':5493415551234' } }],
      },
      select: {
        codigoSeguimiento: true,
        estado: true,
        categoria: true,
        actualizadoEn: true,
      },
    });
  });

  it('matches a normalized email against the stored email or contact key', async () => {
    prisma.reclamo.findFirst.mockResolvedValue(null);

    await expect(
      service.publicTracking({
        codigoSeguimiento: 'REC-ABC123',
        contacto: 'Citizen@Example.com',
      }),
    ).resolves.toEqual({ status: 'not_found', data: null });

    expect(prisma.reclamo.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          codigoSeguimiento: 'REC-ABC123',
          OR: [
            { correo: 'citizen@example.com' },
            { contactKey: { endsWith: ':citizen@example.com' } },
          ],
        },
      }),
    );
  });

  it('only reads public data for the exact WhatsApp number and tracking code', async () => {
    prisma.reclamo.findFirst.mockResolvedValue({
      codigoSeguimiento: 'REC-ABC123',
      estado: 'resuelto',
      categoria: 'alumbrado',
      actualizadoEn: new Date('2026-10-14T12:00:00.000Z'),
    });

    await expect(
      service.whatsappTracking({
        codigoSeguimiento: 'rec-abc123',
        contactKey: 'whatsapp:phone:5493415551234',
      }),
    ).resolves.toEqual({
      status: 'ok',
      data: {
        trackingCode: 'REC-ABC123',
        status: 'resuelto',
        category: 'alumbrado',
        updatedAt: '2026-10-14T12:00:00.000Z',
      },
    });
    expect(prisma.reclamo.findFirst).toHaveBeenCalledWith({
      where: {
        codigoSeguimiento: 'REC-ABC123',
        contactKey: {
          in: ['whatsapp:phone:5493415551234', 'web:phone:5493415551234'],
        },
      },
      select: {
        codigoSeguimiento: true,
        estado: true,
        categoria: true,
        actualizadoEn: true,
      },
    });
  });

  it('returns no public information when no claim matches both credentials', async () => {
    prisma.reclamo.findFirst.mockResolvedValue(null);

    await expect(
      service.whatsappTracking({
        codigoSeguimiento: 'REC-ABC123',
        contactKey: 'whatsapp:phone:5493415559999',
      }),
    ).resolves.toEqual({ status: 'not_found', data: null });
  });

  it('does not accept a web contact key as a verified WhatsApp identity', async () => {
    const pipe = new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    });
    const metadata = { type: 'body', metatype: WhatsappTrackingDto } as const;
    const data = {
      codigoSeguimiento: 'REC-ABC123',
      contactKey: 'whatsapp:phone:5493415551234',
    };

    await expect(pipe.transform(data, metadata)).resolves.toEqual(data);
    await expect(
      pipe.transform({ ...data, contactKey: 'web:phone:5493415551234' }, metadata),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});