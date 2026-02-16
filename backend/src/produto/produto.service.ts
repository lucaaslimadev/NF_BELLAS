import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Produto } from './entities/produto.entity';

@Injectable()
export class ProdutoService {
  constructor(
    @InjectRepository(Produto)
    private readonly repo: Repository<Produto>,
  ) {}

  async findAll(apenasAtivos = true): Promise<Produto[]> {
    const where: any = {};
    if (apenasAtivos) where.ativo = 1;
    return this.repo.find({ where, order: { descricao: 'ASC' } });
  }

  async findOne(id: number): Promise<Produto> {
    const produto = await this.repo.findOne({ where: { id } });
    if (!produto) throw new NotFoundException('Produto não encontrado');
    return produto;
  }

  async findByCodigo(codigo: string): Promise<Produto | null> {
    return this.repo.findOne({ where: { codigo } });
  }

  async create(dto: Partial<Produto>): Promise<Produto> {
    const produto = this.repo.create(dto);
    return this.repo.save(produto);
  }

  async update(id: number, dto: Partial<Produto>): Promise<Produto> {
    await this.findOne(id);
    await this.repo.update(id, dto as any);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    await this.repo.delete(id);
  }
}
