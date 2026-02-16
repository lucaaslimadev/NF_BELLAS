import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('logs')
export class Log {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 10 })
  nivel: string;

  @Column({ length: 100 })
  modulo: string;

  @Column({ type: 'text' })
  mensagem: string;

  @Column({ type: 'text', nullable: true })
  detalhes: string;

  @CreateDateColumn()
  created_at: Date;
}
