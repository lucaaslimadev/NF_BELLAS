import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Log } from './entities/log.entity';

@Injectable()
export class LogService {
  constructor(
    @InjectRepository(Log)
    private readonly repo: Repository<Log>,
  ) {}

  async log(nivel: string, modulo: string, mensagem: string, detalhes?: string) {
    const log = this.repo.create({ nivel, modulo, mensagem, detalhes });
    return this.repo.save(log);
  }

  async info(modulo: string, mensagem: string, detalhes?: string) {
    return this.log('info', modulo, mensagem, detalhes);
  }

  async warn(modulo: string, mensagem: string, detalhes?: string) {
    return this.log('warn', modulo, mensagem, detalhes);
  }

  async error(modulo: string, mensagem: string, detalhes?: string) {
    return this.log('error', modulo, mensagem, detalhes);
  }
}
