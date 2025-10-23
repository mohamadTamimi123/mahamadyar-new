import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Event } from './event.entity';
import { People } from '../people/people.entity';
import { FamilyBranch } from '../family-branch/family-branch.entity';
import { User } from '../user/user.entity';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Event, People, FamilyBranch, User])],
  providers: [EventsService],
  controllers: [EventsController],
})
export class EventsModule {}


