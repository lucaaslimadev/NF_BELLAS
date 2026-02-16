import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('empresa')
export class Empresa {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 200 })
  razao_social: string;

  @Column({ length: 200, nullable: true })
  nome_fantasia: string;

  @Column({ length: 14, unique: true })
  cnpj: string;

  @Column({ length: 20, nullable: true })
  ie: string;

  @Column({ length: 20, nullable: true })
  ie_st: string;

  @Column({ type: 'integer', default: 1 })
  crt: number;

  @Column({ length: 200 })
  logradouro: string;

  @Column({ length: 20 })
  numero: string;

  @Column({ length: 100, nullable: true })
  complemento: string;

  @Column({ length: 100 })
  bairro: string;

  @Column({ length: 7 })
  cod_municipio: string;

  @Column({ length: 100 })
  nome_municipio: string;

  @Column({ length: 2 })
  uf: string;

  @Column({ length: 8 })
  cep: string;

  @Column({ length: 4, default: '105' })
  cod_pais: string;

  @Column({ length: 60, default: 'Brasil' })
  nome_pais: string;

  @Column({ length: 20, nullable: true })
  fone: string;

  @Column({ length: 100, nullable: true })
  email: string;

  @Column({ length: 10, nullable: true })
  csc_id: string;

  @Column({ length: 100, nullable: true })
  csc: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
