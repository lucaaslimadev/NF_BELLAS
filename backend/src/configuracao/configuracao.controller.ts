import { Body, Controller, Get, Put } from '@nestjs/common';
import { ConfiguracaoService } from './configuracao.service';

@Controller('configuracoes')
export class ConfiguracaoController {
  constructor(private readonly service: ConfiguracaoService) {}

  @Get()
  async getAll() {
    return this.service.getAll();
  }

  @Put()
  async setMany(@Body() body: Record<string, string>) {
    for (const [chave, valor] of Object.entries(body)) {
      await this.service.set(chave, String(valor));
    }
    return this.service.getAll();
  }
}
