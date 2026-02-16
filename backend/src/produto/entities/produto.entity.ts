import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('produtos')
export class Produto {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50 })
  codigo: string;

  @Column({ length: 500 })
  descricao: string;

  @Column({ length: 8 })
  ncm: string;

  @Column({ length: 6 })
  unidade: string;

  @Column({ type: 'decimal', precision: 15, scale: 4, default: 0 })
  valor_unitario: number;

  @Column({ length: 4 })
  cfop: string;

  @Column({ length: 7, nullable: true })
  cest: string;

  @Column({ type: 'integer', default: 0 })
  origem: number;

  @Column({ length: 3, nullable: true })
  cst_icms: string;

  @Column({ length: 3, nullable: true })
  csosn: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0, nullable: true })
  aliquota_icms: number;

  @Column({ length: 3, nullable: true })
  cst_ipi: string;

  @Column({ length: 3, nullable: true })
  cst_pis: string;

  @Column({ type: 'decimal', precision: 5, scale: 4, default: 0, nullable: true })
  aliquota_pis: number;

  @Column({ length: 3, nullable: true })
  cst_cofins: string;

  @Column({ type: 'decimal', precision: 5, scale: 4, default: 0, nullable: true })
  aliquota_cofins: number;

  @Column({ type: 'integer', default: 1 })
  ativo: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
