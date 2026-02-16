import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { DatabaseModule } from './database/database.module';
import { EmpresaModule } from './empresa/empresa.module';
import { ClienteModule } from './cliente/cliente.module';
import { ProdutoModule } from './produto/produto.module';
import { NfeModule } from './nfe/nfe.module';
import { CertificadoModule } from './certificado/certificado.module';
import { SefazModule } from './sefaz/sefaz.module';
import { LogModule } from './log/log.module';
import { ConfiguracaoModule } from './configuracao/configuracao.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env', '.env.local'] }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
      serveRoot: '/',
      exclude: ['/api*'],
    }),
    DatabaseModule,
    LogModule,
    ConfiguracaoModule,
    EmpresaModule,
    ClienteModule,
    ProdutoModule,
    CertificadoModule,
    SefazModule,
    NfeModule,
  ],
})
export class AppModule {}
