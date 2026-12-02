import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CreateReclamoDto } from './dto/create-reclamo.dto';
import { ReclamosService } from './reclamos.service';
import { FindReclamosDto } from './dto/find-reclamos.dto';
import { ReclamoIdDto } from './dto/reclamo-id.dto';
import { UpdateReclamoCommandDto } from './dto/update-reclamo.dto';
import { ReviewResolutionDto } from './dto/review-resolution.dto';
import { RequestNewVisitDto } from './dto/request-new-visit.dto';
import { CloseReclamoDto } from './dto/close-reclamo.dto';
import {
  PublicTrackingDto,
  WhatsappTrackingDto,
} from './dto/public-tracking.dto';
import { CitizenResponseDto } from './dto/citizen-response.dto';
import { ReopenReclamoDto } from './dto/reopen-reclamo.dto';
import { CitizenReopenDto } from './dto/citizen-reopen.dto';
import { ReclamoMetricsDto } from './dto/reclamo-metrics.dto';

@Controller()
export class ReclamosController {
  private readonly logger = new Logger(ReclamosController.name);

  constructor(private readonly reclamosService: ReclamosService) {}

  // Suscriptor NATS del tópico 'reclamos.create'.
  // Recibe los datos del reclamo y persiste la operacion; el payload no se escribe en logs.
  // y lo persiste en PostgreSQL vía Prisma dentro de una transacción atómica.
  @MessagePattern('reclamos.create')
  async create(@Payload() payload: CreateReclamoDto) {
    this.logger.log(
      `[${payload.correlationId}] Tópico reclamos.create recibido | canal=${payload.canal} | categoria=${payload.categoria}`,
    );
    return this.reclamosService.create(payload);
  }

  @MessagePattern('reclamos.find-all')
  async findAll(@Payload() payload: FindReclamosDto) {
    this.logger.log(
      `Tópico reclamos.find-all recibido | page=${payload.page} | limit=${payload.limit}`,
    );
    return this.reclamosService.findAll(payload);
  }

  @MessagePattern('reclamos.metrics.summary')
  metricsSummary(@Payload() payload: ReclamoMetricsDto) {
    return this.reclamosService.getMetrics(payload);
  }

  @MessagePattern('reclamos.find-one')
  async findOne(@Payload() payload: ReclamoIdDto) {
    this.logger.log(`Tópico reclamos.find-one recibido | id=${payload.id}`);
    return this.reclamosService.findOne(payload.id, payload);
  }

  @MessagePattern('reclamos.public-tracking')
  publicTracking(@Payload() payload: PublicTrackingDto) {
    return this.reclamosService.publicTracking(payload);
  }

  @MessagePattern('reclamos.whatsapp-tracking')
  whatsappTracking(@Payload() payload: WhatsappTrackingDto) {
    return this.reclamosService.whatsappTracking(payload);
  }

  @MessagePattern('reclamos.citizen.response')
  citizenResponse(@Payload() payload: CitizenResponseDto) {
    return this.reclamosService.citizenResponse(payload);
  }

  @MessagePattern('reclamos.reopen')
  reopen(@Payload() payload: ReopenReclamoDto) {
    return this.reclamosService.reopen(payload);
  }

  @MessagePattern('reclamos.citizen.reopen')
  citizenReopen(@Payload() payload: CitizenReopenDto) {
    return this.reclamosService.citizenReopen(payload);
  }

  @MessagePattern('reclamos.history')
  async history(@Payload() payload: ReclamoIdDto) {
    this.logger.log(`Tópico reclamos.history recibido | id=${payload.id}`);
    return this.reclamosService.getHistory(payload.id, payload);
  }

  @MessagePattern('reclamos.resolution.review')
  reviewResolution(@Payload() payload: ReviewResolutionDto) {
    return this.reclamosService.reviewResolution(payload);
  }

  @MessagePattern('reclamos.new-visit.request')
  requestNewVisit(@Payload() payload: RequestNewVisitDto) {
    return this.reclamosService.requestNewVisit(payload);
  }

  @MessagePattern('reclamos.close')
  close(@Payload() payload: CloseReclamoDto) {
    return this.reclamosService.close(payload);
  }

  @MessagePattern('reclamos.update')
  async update(@Payload() payload: UpdateReclamoCommandDto) {
    this.logger.log(`Tópico reclamos.update recibido | id=${payload.id}`);
    return this.reclamosService.update(payload.id, payload.data, payload);
  }

  @MessagePattern('reclamos.remove')
  async remove(@Payload() payload: ReclamoIdDto) {
    this.logger.log(`Tópico reclamos.remove recibido | id=${payload.id}`);
    return this.reclamosService.remove(payload.id, payload);
  }
}
