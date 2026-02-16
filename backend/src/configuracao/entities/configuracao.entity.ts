import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
} from 'typeorm';

@Entity('configuracoes')
export class Configuracao {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100, unique: true })
  chave: string;

  @Column({ type: 'text', nullable: true })
  valor: string;

  @UpdateDateColumn()
  updated_at: Date;
}
