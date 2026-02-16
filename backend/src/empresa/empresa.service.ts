import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Empresa } from './entities/empresa.entity';

@Injectable()
export class EmpresaService {
  constructor(
    @InjectRepository(Empresa)
    private readonly repo: Repository<Empresa>,
  ) {}

  async findOne(id: number): Promise<Empresa> {
    const empresa = await this.repo.findOne({ where: { id } });
    if (!empresa) throw new NotFoundException('Empresa não encontrada');
    return empresa;
  }

  async findFirst(): Promise<Empresa | null> {
    return this.repo.findOne({ where: {} });
  }

  async create(dto: Partial<Empresa>): Promise<Empresa> {
    const empresa = this.repo.create(dto);
    return this.repo.save(empresa);
  }

  async update(id: number, dto: Partial<Empresa>): Promise<Empresa> {
    await this.findOne(id);
    await this.repo.update(id, dto as any);
    return this.findOne(id);
  }
}
