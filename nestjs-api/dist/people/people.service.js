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
exports.PeopleService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const people_entity_1 = require("./people.entity");
const user_entity_1 = require("../user/user.entity");
const photo_entity_1 = require("../photo/photo.entity");
const activity_log_service_1 = require("../activity-log/activity-log.service");
let PeopleService = class PeopleService {
    peopleRepository;
    userRepository;
    photoRepository;
    activityLogService;
    constructor(peopleRepository, userRepository, photoRepository, activityLogService) {
        this.peopleRepository = peopleRepository;
        this.userRepository = userRepository;
        this.photoRepository = photoRepository;
        this.activityLogService = activityLogService;
    }
    async findAll() {
        return this.peopleRepository.find({
            relations: ['father', 'children', 'familyBranch', 'spouse', 'user'],
        });
    }
    async findAllWithRelations(withParam) {
        const relations = ['father', 'children', 'familyBranch', 'spouse', 'user'];
        if (withParam) {
            const additionalRelations = withParam.split(',');
            additionalRelations.forEach(rel => {
                if (rel === 'family_branch') {
                    if (!relations.includes('familyBranch')) {
                        relations.push('familyBranch');
                    }
                }
                else if (!relations.includes(rel)) {
                    relations.push(rel);
                }
            });
        }
        return this.peopleRepository.find({
            relations,
        });
    }
    async findOne(id, withParam) {
        const relations = ['father', 'children', 'familyBranch', 'spouse', 'user'];
        if (withParam) {
            const additionalRelations = withParam.split(',');
            additionalRelations.forEach(rel => {
                if (rel === 'family_branch') {
                    if (!relations.includes('familyBranch')) {
                        relations.push('familyBranch');
                    }
                }
                else if (!relations.includes(rel)) {
                    relations.push(rel);
                }
            });
        }
        return this.peopleRepository.findOne({
            where: { id },
            relations,
        });
    }
    async create(peopleData, ipAddress, userAgent) {
        const registrationCode = await this.generateUniqueRegistrationCode();
        console.log('=== PEOPLE CREATE DEBUG ===');
        console.log('Received peopleData:', peopleData);
        console.log('country:', peopleData.country);
        console.log('city:', peopleData.city);
        const people = this.peopleRepository.create({
            ...peopleData,
            registration_code: registrationCode,
        });
        console.log('Created people object:', people);
        const savedPeople = await this.peopleRepository.save(people);
        console.log('Saved people:', savedPeople);
        console.log('=== END DEBUG ===');
        if (peopleData.spouse_id) {
            await this.peopleRepository.update(peopleData.spouse_id, {
                spouse_id: savedPeople.id,
            });
            await this.activityLogService.logFamilyMemberAdded(peopleData.spouse_id, savedPeople, ipAddress, userAgent);
        }
        if (peopleData.father_id) {
            await this.activityLogService.logFamilyMemberAdded(peopleData.father_id, savedPeople, ipAddress, userAgent);
        }
        return savedPeople;
    }
    async generateUniqueRegistrationCode() {
        let code = '';
        let isUnique = false;
        while (!isUnique) {
            const randomNumber = Math.floor(100000 + Math.random() * 900000);
            code = `REG${randomNumber}`;
            const existingPerson = await this.peopleRepository.findOne({
                where: { registration_code: code }
            });
            if (!existingPerson) {
                isUnique = true;
            }
        }
        return code;
    }
    async update(id, peopleData) {
        console.log('=== PEOPLE UPDATE DEBUG ===');
        console.log('Updating person ID:', id);
        console.log('Received peopleData:', peopleData);
        console.log('country:', peopleData.country);
        console.log('city:', peopleData.city);
        await this.peopleRepository.update(id, peopleData);
        console.log('Update completed, fetching updated person...');
        const updatedPeople = await this.findOne(id);
        if (!updatedPeople) {
            throw new common_1.NotFoundException(`People with ID ${id} not found`);
        }
        console.log('Updated people:', updatedPeople);
        console.log('=== END UPDATE DEBUG ===');
        return updatedPeople;
    }
    async remove(id) {
        await this.peopleRepository.delete(id);
    }
    async findAllWithFathers() {
        return this.peopleRepository.find({
            relations: ['father', 'familyBranch'],
        });
    }
    async findAllWithChildren() {
        return this.peopleRepository.find({
            relations: ['children', 'familyBranch'],
        });
    }
    async findByFatherId(fatherId) {
        return this.peopleRepository.find({
            where: { father_id: fatherId },
            relations: ['father', 'children', 'familyBranch'],
        });
    }
    async findRootPeople() {
        return this.peopleRepository.find({
            where: { father_id: (0, typeorm_2.IsNull)() },
            relations: ['children', 'familyBranch'],
        });
    }
    async findByRegistrationCode(registrationCode) {
        return this.peopleRepository.findOne({
            where: { registration_code: registrationCode },
            relations: ['father', 'children', 'familyBranch'],
        });
    }
    async getImmediateFamily(personId) {
        const person = await this.peopleRepository.findOne({
            where: { id: personId },
            relations: ['father', 'spouse', 'children', 'familyBranch'],
        });
        if (!person) {
            throw new common_1.NotFoundException(`Person with ID ${personId} not found`);
        }
        return {
            person,
            father: person.father,
            spouse: person.spouse,
            children: person.children || [],
        };
    }
    async getUserFamily(userId) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['people']
        });
        if (!user || !user.people) {
            return [];
        }
        return this.getFamilyTree(user.people.id);
    }
    async completeProfile(id, updateData) {
        const person = await this.peopleRepository.findOne({
            where: { id },
            relations: ['spouse']
        });
        if (!person) {
            throw new Error('شخص یافت نشد');
        }
        if (updateData.birth_date) {
            person.birth_date = new Date(updateData.birth_date);
        }
        if (updateData.birth_place !== undefined) {
            person.birth_place = updateData.birth_place;
        }
        if (updateData.job !== undefined) {
            person.job = updateData.job;
        }
        if (updateData.current_location !== undefined) {
            person.current_location = updateData.current_location;
        }
        if (updateData.profile_photo !== undefined) {
            person.profile_photo = updateData.profile_photo;
        }
        if (updateData.is_deceased !== undefined) {
            person.is_deceased = updateData.is_deceased;
        }
        if (updateData.death_date) {
            person.death_date = new Date(updateData.death_date);
        }
        if (updateData.spouse_name || updateData.spouse_last_name) {
            if (person.spouse) {
                if (updateData.spouse_name) {
                    person.spouse.name = updateData.spouse_name;
                }
                if (updateData.spouse_last_name) {
                    person.spouse.last_name = updateData.spouse_last_name;
                }
                await this.peopleRepository.save(person.spouse);
            }
            else {
                const spouse = this.peopleRepository.create({
                    name: updateData.spouse_name || '',
                    last_name: updateData.spouse_last_name || '',
                    profile_completed: false
                });
                const savedSpouse = await this.peopleRepository.save(spouse);
                person.spouse_id = savedSpouse.id;
            }
        }
        person.profile_completed = true;
        const savedPerson = await this.peopleRepository.save(person);
        await this.activityLogService.logProfileCompletion(savedPerson.id, updateData);
        return savedPerson;
    }
    async getFamilyTree(personId) {
        const allPeople = await this.peopleRepository.find({
            relations: ['father', 'spouse', 'children', 'familyBranch', 'user'],
            cache: false,
        });
        console.log('=== FAMILY TREE DEBUG ===');
        console.log('All people from database:', allPeople.length);
        console.log('All people details:', allPeople.map(p => ({
            id: p.id,
            name: p.name,
            last_name: p.last_name,
            father_id: p.father_id,
            spouse_id: p.spouse_id,
            has_father: !!p.father,
            has_spouse: !!p.spouse,
            children_count: p.children?.length || 0
        })));
        const person = allPeople.find(p => p.id === personId);
        if (!person) {
            throw new common_1.NotFoundException(`Person with ID ${personId} not found`);
        }
        console.log('Main person:', {
            id: person.id,
            name: person.name,
            last_name: person.last_name,
            father_id: person.father_id,
            spouse_id: person.spouse_id
        });
        const familyMembers = [];
        const processedIds = new Set();
        familyMembers.push(person);
        processedIds.add(person.id);
        for (const p of allPeople) {
            if (processedIds.has(p.id))
                continue;
            let isConnected = false;
            for (const familyMember of familyMembers) {
                if (p.id === familyMember.father_id) {
                    isConnected = true;
                    break;
                }
                if (p.id === familyMember.spouse_id) {
                    isConnected = true;
                    break;
                }
                if (familyMember.children?.some(child => child.id === p.id)) {
                    isConnected = true;
                    break;
                }
                if (p.father_id && familyMembers.some(fm => fm.id === p.father_id)) {
                    isConnected = true;
                    break;
                }
                if (p.spouse_id && familyMembers.some(fm => fm.id === p.spouse_id)) {
                    isConnected = true;
                    break;
                }
            }
            if (isConnected) {
                familyMembers.push(p);
                processedIds.add(p.id);
                console.log(`Added connected person: ${p.name} ${p.last_name} (ID: ${p.id})`);
            }
        }
        console.log('=== FINAL RESULT ===');
        console.log('Final family members count:', familyMembers.length);
        console.log('Final family members:', familyMembers.map(f => ({
            id: f.id,
            name: f.name,
            last_name: f.last_name,
            father_id: f.father_id,
            spouse_id: f.spouse_id
        })));
        return familyMembers;
    }
    async addSpouse(personId, spouseData, ipAddress, userAgent) {
        const person = await this.findOne(personId);
        if (!person) {
            throw new common_1.NotFoundException(`Person with ID ${personId} not found`);
        }
        const spouse = await this.create({
            name: spouseData.name,
            last_name: spouseData.last_name,
            spouse_id: personId,
        }, ipAddress, userAgent);
        await this.peopleRepository.update(personId, {
            spouse_id: spouse.id,
        });
        await this.activityLogService.logFamilyMemberAdded(personId, spouse, ipAddress, userAgent);
        return spouse;
    }
    async addPhoto(personId, file, caption) {
        const person = await this.findOne(personId);
        if (!person) {
            throw new common_1.NotFoundException(`Person with ID ${personId} not found`);
        }
        const photo = this.photoRepository.create({
            people_id: personId,
            url: `/uploads/${file.filename}`,
            caption: caption || undefined,
            filename: file.filename,
            original_name: file.originalname,
            mime_type: file.mimetype,
            file_size: file.size,
            file_path: file.path,
            user_id: 1,
        });
        return this.photoRepository.save(photo);
    }
    async removePhoto(personId, photoId) {
        const photo = await this.photoRepository.findOne({
            where: { id: photoId, people_id: personId },
        });
        if (!photo) {
            throw new common_1.NotFoundException(`Photo with ID ${photoId} not found for person ${personId}`);
        }
        await this.photoRepository.remove(photo);
    }
};
exports.PeopleService = PeopleService;
exports.PeopleService = PeopleService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(people_entity_1.People)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(photo_entity_1.Photo)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        activity_log_service_1.ActivityLogService])
], PeopleService);
//# sourceMappingURL=people.service.js.map