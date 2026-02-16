import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { NfeItem } from './nfe-item.entity';
import { Empresa } from '../../empresa/entities/empresa.entity';
import { Cliente } from '../../cliente/entities/cliente.entity';

@Entity('nfe')
export class Nfe {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  id_empresa: number;

  @Column()
  id_cliente: number;

  @Column({ length: 44, unique: true, nullable: true })
  chave: string;

  @Column({ type: 'integer', default: 1 })
  serie: number;

  @Column({ type: 'integer' })
  numero: number;

  @Column({ type: 'datetime' })
  data_emissao: Date;

  @Column({ type: 'datetime', nullable: true })
  data_saida: Date;

  @Column({ length: 1, default: '1' })
  tipo_operacao: string;

  @Column({ length: 1, default: '0' })
  tipo_nf: string;

  @Column({ length: 1, default: '1' })
  finalidade: string;

  @Column({ length: 200 })
  natureza_operacao: string;

  @Column({ length: 20, default: 'rascunho' })
  status: string;

  @Column({ length: 20, nullable: true })
  protocolo: string;

  @Column({ type: 'datetime', nullable: true })
  data_autorizacao: Date;

  @Column({ type: 'text', nullable: true })
  xml_enviado: string;

  @Column({ type: 'text', nullable: true })
  xml_autorizado: string;

  @Column({ type: 'text', nullable: true })
  motivo_rejeicao: string;

  @Column({ type: 'text', nullable: true })
  motivo_cancelamento: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  valor_produtos: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  valor_total: number;

  @ManyToOne(() => Empresa)
  @JoinColumn({ name: 'id_empresa' })
  empresa: Empresa;

  @ManyToOne(() => Cliente)
  @JoinColumn({ name: 'id_cliente' })
  cliente: Cliente;

  @OneToMany(() => NfeItem, (item) => item.nfe)
  itens: NfeItem[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
