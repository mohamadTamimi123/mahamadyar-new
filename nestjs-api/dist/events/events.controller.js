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
exports.EventsController = void 0;
const common_1 = require("@nestjs/common");
const events_service_1 = require("./events.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let EventsController = class EventsController {
    events;
    constructor(events) {
        this.events = events;
    }
    async list(group_id) {
        return this.events.list(group_id ? +group_id : undefined);
    }
    async getTodayEvents() {
        return this.events.getTodayEvents();
    }
    async getPendingApprovals(req) {
        const user = req.user;
        if (!(user.role === 'admin' || user.role === 'branch_manager')) {
            throw new common_1.ForbiddenException('Only admins and branch managers can view pending approvals');
        }
        return this.events.getPendingApprovals();
    }
    async generateBirthdayAndDeathEvents(req) {
        const userId = req.user.id;
        await this.events.generateBirthdayAndDeathEvents(userId);
        return { message: 'Birthday and death events generated successfully' };
    }
    async create(body, req) {
        const user = req.user;
        const canCreateDirectly = user.role === 'admin' || user.role === 'branch_manager';
        const payload = {
            group_id: body.group_id ?? null,
            type: body.type,
            title: body.title,
            date: new Date(body.date),
            requires_approval: !canCreateDirectly,
            is_approved: canCreateDirectly,
            requested_by_user_id: user.id,
        };
        if (body.location)
            payload.location = body.location;
        if (body.description)
            payload.description = body.description;
        return this.events.create(payload);
    }
    async approveEvent(id, body, req) {
        const user = req.user;
        if (!(user.role === 'admin' || user.role === 'branch_manager')) {
            throw new common_1.ForbiddenException('Only admins and branch managers can approve events');
        }
        return this.events.approveEvent(id, user.id, body.approved, body.notes);
    }
    async deleteEvent(id, req) {
        const user = req.user;
        if (!(user.role === 'admin' || user.role === 'branch_manager')) {
            throw new common_1.ForbiddenException('Only admins and branch managers can delete events');
        }
        return this.events.deleteEvent(id);
    }
};
exports.EventsController = EventsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('group_id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "list", null);
__decorate([
    (0, common_1.Get)('today'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "getTodayEvents", null);
__decorate([
    (0, common_1.Get)('pending-approvals'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "getPendingApprovals", null);
__decorate([
    (0, common_1.Post)('generate-birthday-death'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "generateBirthdayAndDeathEvents", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id/approve'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object, Object]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "approveEvent", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "deleteEvent", null);
exports.EventsController = EventsController = __decorate([
    (0, common_1.Controller)('events'),
    __metadata("design:paramtypes", [events_service_1.EventsService])
], EventsController);
//# sourceMappingURL=events.controller.js.map