import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'example_dict' })
export class ExampleDictEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ nullable: true })
  name?: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ type: 'numeric', nullable: true })
  amount?: number;

  @CreateDateColumn({ name: 'cdt' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'udt' })
  updatedAt!: Date;

  @Column({ name: 'rdt', type: 'timestamptz', nullable: true })
  rdt?: Date | null;
}


