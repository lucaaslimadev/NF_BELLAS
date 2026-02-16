import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('historico_transmissao')
export class HistoricoTransmissao {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  id_nfe: number;

  @Column({ type: 'datetime' })
  data_hora: Date;

  @Column({ type: 'integer' })
  sucesso: number;

  @Column({ length: 10, nullable: true })
  codigo_resposta: string;

  @Column({ type: 'text', nullable: true })
  mensagem_resposta: string;

  @Column({ length: 20, nullable: true })
  protocolo: string;

  @CreateDateColumn()
  created_at: Date;
}
