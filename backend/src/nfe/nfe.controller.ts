import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { NfeService } from './nfe.service';

@Controller('nfe')
export class NfeController {
  constructor(private readonly service: NfeService) {}

  @Get()
  async list(
    @Query('status') status?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.findAll({
      status,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  @Get(':id')
  async getOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post('rascunho')
  async criarRascunho(@Body() body: any) {
    return this.service.criarRascunho(body);
  }

  @Post(':id/emitir')
  async emitir(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { certificadoThumbprint?: string },
  ) {
    return this.service.emitir(id, body?.certificadoThumbprint);
  }

  @Post(':id/cancelar')
  async cancelar(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { justificativa: string },
  ) {
    return this.service.cancelar(id, body.justificativa);
  }

  @Get(':id/xml/:tipo')
  async getXml(
    @Param('id', ParseIntPipe) id: number,
    @Param('tipo') tipo: 'enviado' | 'autorizado',
  ) {
    const xml = await this.service.getXml(id, tipo);
    return { xml };
  }
}
