import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from './event.entity';
import { People } from '../people/people.entity';
import { FamilyBranch } from '../family-branch/family-branch.entity';
import { User } from '../user/user.entity';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private repo: Repository<Event>,
    @InjectRepository(People)
    private peopleRepo: Repository<People>,
    @InjectRepository(FamilyBranch)
    private familyBranchRepo: Repository<FamilyBranch>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async list(group_id?: number) {
    if (group_id) {
      return this.repo.find({ 
        where: { group_id }, 
        order: { date: 'DESC' },
        relations: ['requestedByUser', 'approvedByUser']
      });
    }
    return this.repo.find({ 
      order: { date: 'DESC' },
      relations: ['requestedByUser', 'approvedByUser']
    });
  }

  async create(data: Partial<Event>) {
    const e = this.repo.create(data);
    return this.repo.save(e);
  }

  async getTodayEvents(): Promise<Event[]> {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    return this.repo
      .createQueryBuilder('event')
      .leftJoinAndSelect('event.requestedByUser', 'requestedByUser')
      .leftJoinAndSelect('event.approvedByUser', 'approvedByUser')
      .where('event.date >= :startOfDay', { startOfDay })
      .andWhere('event.date < :endOfDay', { endOfDay })
      .orderBy('event.date', 'ASC')
      .getMany();
  }

  async generateBirthdayAndDeathEvents(userId?: number): Promise<void> {
    const today = new Date();
    const currentYear = today.getFullYear();

    let peopleWithBirthdays: People[] = [];
    let deceasedPeople: People[] = [];

    if (userId) {
      // Get user's family branch members
      const user = await this.userRepo.findOne({
        where: { id: userId },
        relations: ['people']
      });

      if (user && user.people) {
        // Get all family branches that contain this user's family
        const familyBranches = await this.familyBranchRepo
          .createQueryBuilder('branch')
          .leftJoinAndSelect('branch.members', 'members')
          .where('branch.is_active = :isActive', { isActive: true })
          .andWhere('members.id = :userId', { userId: user.people.id })
          .getMany();

        // Get all members from user's family branches
        const allFamilyMembers = new Set<number>();
        for (const branch of familyBranches) {
          branch.members.forEach(member => allFamilyMembers.add(member.id));
        }

        // Get people with birth dates from family branches
        peopleWithBirthdays = await this.peopleRepo
          .createQueryBuilder('people')
          .where('people.birth_date IS NOT NULL')
          .andWhere('people.id IN (:...memberIds)', { memberIds: Array.from(allFamilyMembers) })
          .getMany();

        // Get deceased people with death dates from family branches
        deceasedPeople = await this.peopleRepo
          .createQueryBuilder('people')
          .where('people.is_deceased = :isDeceased', { isDeceased: true })
          .andWhere('people.death_date IS NOT NULL')
          .andWhere('people.id IN (:...memberIds)', { memberIds: Array.from(allFamilyMembers) })
          .getMany();
      }
    } else {
      // Fallback: Get all people with birth dates
      peopleWithBirthdays = await this.peopleRepo
        .createQueryBuilder('people')
        .where('people.birth_date IS NOT NULL')
        .getMany();

      // Get all deceased people with death dates
      deceasedPeople = await this.peopleRepo
        .createQueryBuilder('people')
        .where('people.is_deceased = :isDeceased', { isDeceased: true })
        .andWhere('people.death_date IS NOT NULL')
        .getMany();
    }

    // Generate birthday events for current year
    for (const person of peopleWithBirthdays) {
      if (person.birth_date) {
        const birthDate = new Date(person.birth_date);
        const birthdayThisYear = new Date(currentYear, birthDate.getMonth(), birthDate.getDate());
        
        // Check if birthday event already exists for this year
        const existingEvent = await this.repo.findOne({
          where: {
            type: 'birthday',
            related_person_id: person.id,
            date: birthdayThisYear,
            is_auto_generated: true
          }
        });

        if (!existingEvent) {
          await this.repo.save({
            type: 'birthday',
            title: `تولد ${person.name} ${person.last_name || ''}`,
            date: birthdayThisYear,
            description: `تولد ${person.name} ${person.last_name || ''}`,
            is_auto_generated: true,
            related_person_id: person.id,
            requires_approval: false,
            is_approved: true
          });
        }
      }
    }

    // Generate death anniversary events for current year
    for (const person of deceasedPeople) {
      if (person.death_date) {
        const deathDate = new Date(person.death_date);
        const deathAnniversaryThisYear = new Date(currentYear, deathDate.getMonth(), deathDate.getDate());
        
        // Check if death anniversary event already exists for this year
        const existingEvent = await this.repo.findOne({
          where: {
            type: 'death_anniversary',
            related_person_id: person.id,
            date: deathAnniversaryThisYear,
            is_auto_generated: true
          }
        });

        if (!existingEvent) {
          await this.repo.save({
            type: 'death_anniversary',
            title: `سالگرد وفات ${person.name} ${person.last_name || ''}`,
            date: deathAnniversaryThisYear,
            description: `سالگرد وفات ${person.name} ${person.last_name || ''}`,
            is_auto_generated: true,
            related_person_id: person.id,
            requires_approval: false,
            is_approved: true
          });
        }
      }
    }
  }

  async getPendingApprovals(): Promise<Event[]> {
    return this.repo.find({
      where: {
        requires_approval: true,
        is_approved: false
      },
      order: { createdAt: 'DESC' },
      relations: ['requestedByUser', 'approvedByUser']
    });
  }

  async approveEvent(id: number, approverId: number, approved: boolean, notes?: string): Promise<Event> {
    const event = await this.repo.findOne({ where: { id } });
    if (!event) {
      throw new Error('رویداد یافت نشد');
    }

    event.is_approved = approved;
    event.approved_by_user_id = approverId;
    event.approval_notes = notes || null;
    event.approved_at = new Date();

    return this.repo.save(event);
  }

  async deleteEvent(id: number): Promise<{ message: string }> {
    const event = await this.repo.findOne({ where: { id } });
    if (!event) {
      throw new Error('رویداد یافت نشد');
    }

    await this.repo.remove(event);
    return { message: 'رویداد با موفقیت حذف شد' };
  }
}


