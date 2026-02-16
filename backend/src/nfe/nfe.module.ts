import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Nfe } from './entities/nfe.entity';
import { NfeItem } from './entities/nfe-item.entity';
import { HistoricoTransmissao } from './entities/historico-transmissao.entity';
import { NfeService } from './nfe.service';
import { NfeController } from './nfe.controller';
import { EmpresaModule } from '../empresa/empresa.module';
import { ClienteModule } from '../cliente/cliente.module';
import { ConfiguracaoModule } from '../configuracao/configuracao.module';
import { CertificadoModule } from '../certificado/certificado.module';
import { SefazModule } from '../sefaz/sefaz.module';
import { LogModule } from '../log/log.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Nfe, NfeItem, HistoricoTransmissao]),
    EmpresaModule,
    ClienteModule,
    ConfiguracaoModule,
    CertificadoModule,
    SefazModule,
    LogModule,
  ],
  controllers: [NfeController],
  providers: [NfeService],
  exports: [NfeService],
})
export class NfeModule {}
