import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Configuracao } from './entities/configuracao.entity';

@Injectable()
export class ConfiguracaoService {
  constructor(
    @InjectRepository(Configuracao)
    private readonly repo: Repository<Configuracao>,
  ) {}

  async get(chave: string): Promise<string | null> {
    const c = await this.repo.findOne({ where: { chave } });
    return c?.valor ?? null;
  }

  async set(chave: string, valor: string): Promise<void> {
    let c = await this.repo.findOne({ where: { chave } });
    if (c) {
      c.valor = valor;
      await this.repo.save(c);
    } else {
      c = this.repo.create({ chave, valor });
      await this.repo.save(c);
    }
  }

  async getNumber(chave: string): Promise<number | null> {
    const v = await this.get(chave);
    if (v == null) return null;
    const n = Number(v);
    return Number.isNaN(n) ? null : n;
  }

  async getAll(): Promise<Record<string, string>> {
    const list = await this.repo.find();
    const out: Record<string, string> = {};
    for (const c of list) out[c.chave] = c.valor ?? '';
    return out;
  }
}
