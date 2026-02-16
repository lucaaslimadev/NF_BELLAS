import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { Empresa } from '../empresa/entities/empresa.entity';
import { Cliente } from '../cliente/entities/cliente.entity';
import { Produto } from '../produto/entities/produto.entity';
import { Nfe } from '../nfe/entities/nfe.entity';
import { NfeItem } from '../nfe/entities/nfe-item.entity';
import { Configuracao } from '../configuracao/entities/configuracao.entity';
import { Log } from '../log/entities/log.entity';
import { HistoricoTransmissao } from '../nfe/entities/historico-transmissao.entity';

const getDatabasePath = (): string => {
  const base = process.env.DATABASE_PATH || join(process.cwd(), 'data');
  return join(base, 'nfe_bellas.db');
};

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: getDatabasePath(),
      entities: [
        Empresa,
        Cliente,
        Produto,
        Nfe,
        NfeItem,
        Configuracao,
        Log,
        HistoricoTransmissao,
      ],
      synchronize: process.env.NODE_ENV !== 'production',
      logging: process.env.NODE_ENV === 'development',
    }),
  ],
})
export class DatabaseModule {}
