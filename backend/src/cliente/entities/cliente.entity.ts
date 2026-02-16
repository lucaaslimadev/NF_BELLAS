import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('clientes')
export class Cliente {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 1, default: 'J' })
  tipo_pessoa: string;

  @Column({ length: 14 })
  cnpj_cpf: string;

  @Column({ length: 200 })
  razao_social: string;

  @Column({ length: 20, nullable: true })
  ie: string;

  @Column({ length: 20, nullable: true })
  ie_st: string;

  @Column({ length: 200, nullable: true })
  logradouro: string;

  @Column({ length: 20, nullable: true })
  numero: string;

  @Column({ length: 100, nullable: true })
  complemento: string;

  @Column({ length: 100, nullable: true })
  bairro: string;

  @Column({ length: 7, nullable: true })
  cod_municipio: string;

  @Column({ length: 100, nullable: true })
  nome_municipio: string;

  @Column({ length: 2, nullable: true })
  uf: string;

  @Column({ length: 8, nullable: true })
  cep: string;

  @Column({ length: 4, nullable: true })
  cod_pais: string;

  @Column({ length: 60, nullable: true })
  nome_pais: string;

  @Column({ length: 20, nullable: true })
  fone: string;

  @Column({ length: 100, nullable: true })
  email: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
