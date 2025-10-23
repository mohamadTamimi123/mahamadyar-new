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
exports.PeopleController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const people_service_1 = require("./people.service");
let PeopleController = class PeopleController {
    peopleService;
    constructor(peopleService) {
        this.peopleService = peopleService;
    }
    async findAll(withParam) {
        if (withParam === 'fathers') {
            return this.peopleService.findAllWithFathers();
        }
        else if (withParam === 'children') {
            return this.peopleService.findAllWithChildren();
        }
        else if (withParam === 'root') {
            return this.peopleService.findRootPeople();
        }
        else if (withParam) {
            return this.peopleService.findAllWithRelations(withParam);
        }
        return this.peopleService.findAll();
    }
    async findOne(id, withParam) {
        const people = await this.peopleService.findOne(id, withParam);
        if (!people) {
            throw new common_1.NotFoundException(`People with ID ${id} not found`);
        }
        return people;
    }
    async findByFatherId(fatherId) {
        return this.peopleService.findByFatherId(fatherId);
    }
    async findByRegistrationCode(registrationCode) {
        const people = await this.peopleService.findByRegistrationCode(registrationCode);
        if (!people) {
            throw new common_1.NotFoundException(`People with registration code ${registrationCode} not found`);
        }
        return people;
    }
    async getImmediateFamily(id) {
        return this.peopleService.getImmediateFamily(id);
    }
    async getFamilyTree(id) {
        return this.peopleService.getFamilyTree(id);
    }
    async getUserFamily(userId) {
        return this.peopleService.getUserFamily(userId);
    }
    async completeProfile(id, updateData) {
        return this.peopleService.completeProfile(id, updateData);
    }
    async create(peopleData, req) {
        const ipAddress = req.ip || req.connection.remoteAddress;
        const userAgent = req.headers['user-agent'];
        return this.peopleService.create(peopleData, ipAddress, userAgent);
    }
    async update(id, peopleData) {
        return this.peopleService.update(id, peopleData);
    }
    async remove(id) {
        return this.peopleService.remove(id);
    }
    async addSpouse(id, spouseData, req) {
        const ipAddress = req.ip || req.connection.remoteAddress;
        const userAgent = req.headers['user-agent'];
        return this.peopleService.addSpouse(id, spouseData, ipAddress, userAgent);
    }
    async uploadPhoto(id, file, body) {
        if (!file) {
            throw new common_1.NotFoundException('No file uploaded');
        }
        return this.peopleService.addPhoto(id, file, body.caption);
    }
    async deletePhoto(id, photoId) {
        return this.peopleService.removePhoto(id, photoId);
    }
};
exports.PeopleController = PeopleController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('with')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PeopleController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('with')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, String]),
    __metadata("design:returntype", Promise)
], PeopleController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('father/:fatherId'),
    __param(0, (0, common_1.Param)('fatherId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], PeopleController.prototype, "findByFatherId", null);
__decorate([
    (0, common_1.Get)('code/:registrationCode'),
    __param(0, (0, common_1.Param)('registrationCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PeopleController.prototype, "findByRegistrationCode", null);
__decorate([
    (0, common_1.Get)(':id/family'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], PeopleController.prototype, "getImmediateFamily", null);
__decorate([
    (0, common_1.Get)(':id/family-tree'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], PeopleController.prototype, "getFamilyTree", null);
__decorate([
    (0, common_1.Get)('user/:userId/family'),
    __param(0, (0, common_1.Param)('userId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], PeopleController.prototype, "getUserFamily", null);
__decorate([
    (0, common_1.Put)(':id/complete-profile'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], PeopleController.prototype, "completeProfile", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PeopleController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], PeopleController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], PeopleController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':id/add-spouse'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object, Object]),
    __metadata("design:returntype", Promise)
], PeopleController.prototype, "addSpouse", null);
__decorate([
    (0, common_1.Post)(':id/photos'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('photo')),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.UploadedFile)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object, Object]),
    __metadata("design:returntype", Promise)
], PeopleController.prototype, "uploadPhoto", null);
__decorate([
    (0, common_1.Delete)(':id/photos/:photoId'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Param)('photoId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], PeopleController.prototype, "deletePhoto", null);
exports.PeopleController = PeopleController = __decorate([
    (0, common_1.Controller)('people'),
    __metadata("design:paramtypes", [people_service_1.PeopleService])
], PeopleController);
//# sourceMappingURL=people.controller.js.map