import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Nfe } from './nfe.entity';

@Entity('nfe_itens')
export class NfeItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  id_nfe: number;

  @Column({ type: 'integer', nullable: true })
  id_produto: number;

  @Column({ type: 'integer' })
  numero_item: number;

  @Column({ length: 50 })
  codigo: string;

  @Column({ length: 500 })
  descricao: string;

  @Column({ length: 8 })
  ncm: string;

  @Column({ length: 4 })
  cfop: string;

  @Column({ length: 6 })
  unidade: string;

  @Column({ type: 'decimal', precision: 15, scale: 4 })
  quantidade: number;

  @Column({ type: 'decimal', precision: 15, scale: 4 })
  valor_unitario: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  valor_total: number;

  @Column({ length: 7, nullable: true })
  cest: string;

  @Column({ type: 'integer', default: 0, nullable: true })
  origem: number;

  @Column({ length: 3, nullable: true })
  cst_icms: string;

  @Column({ length: 3, nullable: true })
  csosn: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0, nullable: true })
  aliquota_icms: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0, nullable: true })
  valor_icms: number;

  @Column({ length: 3, nullable: true })
  cst_pis: string;

  @Column({ type: 'decimal', precision: 5, scale: 4, default: 0, nullable: true })
  aliquota_pis: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0, nullable: true })
  valor_pis: number;

  @Column({ length: 3, nullable: true })
  cst_cofins: string;

  @Column({ type: 'decimal', precision: 5, scale: 4, default: 0, nullable: true })
  aliquota_cofins: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0, nullable: true })
  valor_cofins: number;

  @ManyToOne(() => Nfe, (nfe) => nfe.itens, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_nfe' })
  nfe: Nfe;

  @CreateDateColumn()
  created_at: Date;
}
