import { Get } from '@nestjs/common';
import { CertificadoService } from './certificado.service';

@Controller('certificados')
export class CertificadoController {
  constructor(private readonly service: CertificadoService) {}

  @Get()
  async listar() {
    return this.service.listarCertificados();
  }
}
