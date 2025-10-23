"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const event_entity_1 = require("./event.entity");
const people_entity_1 = require("../people/people.entity");
const family_branch_entity_1 = require("../family-branch/family-branch.entity");
const user_entity_1 = require("../user/user.entity");
let EventsService = class EventsService {
    repo;
    peopleRepo;
    familyBranchRepo;
    userRepo;
    constructor(repo, peopleRepo, familyBranchRepo, userRepo) {
        this.repo = repo;
        this.peopleRepo = peopleRepo;
        this.familyBranchRepo = familyBranchRepo;
        this.userRepo = userRepo;
    }
    async list(group_id) {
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
    async create(data) {
        const e = this.repo.create(data);
        return this.repo.save(e);
    }
    async getTodayEvents() {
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
    async generateBirthdayAndDeathEvents(userId) {
        const today = new Date();
        const currentYear = today.getFullYear();
        let peopleWithBirthdays = [];
        let deceasedPeople = [];
        if (userId) {
            const user = await this.userRepo.findOne({
                where: { id: userId },
                relations: ['people']
            });
            if (user && user.people) {
                const familyBranches = await this.familyBranchRepo
                    .createQueryBuilder('branch')
                    .leftJoinAndSelect('branch.members', 'members')
                    .where('branch.is_active = :isActive', { isActive: true })
                    .andWhere('members.id = :userId', { userId: user.people.id })
                    .getMany();
                const allFamilyMembers = new Set();
                for (const branch of familyBranches) {
                    branch.members.forEach(member => allFamilyMembers.add(member.id));
                }
                peopleWithBirthdays = await this.peopleRepo
                    .createQueryBuilder('people')
                    .where('people.birth_date IS NOT NULL')
                    .andWhere('people.id IN (:...memberIds)', { memberIds: Array.from(allFamilyMembers) })
                    .getMany();
                deceasedPeople = await this.peopleRepo
                    .createQueryBuilder('people')
                    .where('people.is_deceased = :isDeceased', { isDeceased: true })
                    .andWhere('people.death_date IS NOT NULL')
                    .andWhere('people.id IN (:...memberIds)', { memberIds: Array.from(allFamilyMembers) })
                    .getMany();
            }
        }
        else {
            peopleWithBirthdays = await this.peopleRepo
                .createQueryBuilder('people')
                .where('people.birth_date IS NOT NULL')
                .getMany();
            deceasedPeople = await this.peopleRepo
                .createQueryBuilder('people')
                .where('people.is_deceased = :isDeceased', { isDeceased: true })
                .andWhere('people.death_date IS NOT NULL')
                .getMany();
        }
        for (const person of peopleWithBirthdays) {
            if (person.birth_date) {
                const birthDate = new Date(person.birth_date);
                const birthdayThisYear = new Date(currentYear, birthDate.getMonth(), birthDate.getDate());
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
        for (const person of deceasedPeople) {
            if (person.death_date) {
                const deathDate = new Date(person.death_date);
                const deathAnniversaryThisYear = new Date(currentYear, deathDate.getMonth(), deathDate.getDate());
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
    async getPendingApprovals() {
        return this.repo.find({
            where: {
                requires_approval: true,
                is_approved: false
            },
            order: { createdAt: 'DESC' },
            relations: ['requestedByUser', 'approvedByUser']
        });
    }
    async approveEvent(id, approverId, approved, notes) {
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
    async deleteEvent(id) {
        const event = await this.repo.findOne({ where: { id } });
        if (!event) {
            throw new Error('رویداد یافت نشد');
        }
        await this.repo.remove(event);
        return { message: 'رویداد با موفقیت حذف شد' };
    }
};
exports.EventsService = EventsService;
exports.EventsService = EventsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(event_entity_1.Event)),
    __param(1, (0, typeorm_1.InjectRepository)(people_entity_1.People)),
    __param(2, (0, typeorm_1.InjectRepository)(family_branch_entity_1.FamilyBranch)),
    __param(3, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], EventsService);
//# sourceMappingURL=events.service.js.map