import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, JoinColumn } from 'typeorm';
import { Group } from '../groups/group.entity';
import { User } from '../user/user.entity';

@Entity('events')
export class Event {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: true })
  group_id: number | null;

  @ManyToOne(() => Group, (g) => g.events, { nullable: true })
  @JoinColumn({ name: 'group_id' })
  group: Group | null;

  @Column({ length: 64 })
  type: string; // wedding | funeral | quran | meeting | other

  @Column({ length: 256 })
  title: string;

  @Column({ type: 'timestamp' })
  date: Date;

  @Column({ length: 256, nullable: true })
  location: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  // Approval system fields
  @Column({ default: false })
  requires_approval: boolean;

  @Column({ default: true })
  is_approved: boolean;

  @Column({ type: 'int', nullable: true })
  requested_by_user_id: number | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'requested_by_user_id' })
  requestedByUser: User;

  @Column({ type: 'int', nullable: true })
  approved_by_user_id: number | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'approved_by_user_id' })
  approvedByUser: User;

  @Column({ type: 'text', nullable: true })
  approval_notes: string | null;

  @Column({ type: 'timestamp', nullable: true })
  approved_at: Date | null;

  // Auto-generated event fields
  @Column({ default: false })
  is_auto_generated: boolean;

  @Column({ type: 'int', nullable: true })
  related_person_id: number | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}


