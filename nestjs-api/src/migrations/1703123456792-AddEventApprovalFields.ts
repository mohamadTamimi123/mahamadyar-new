import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddEventApprovalFields1703123456792 implements MigrationInterface {
    name = 'AddEventApprovalFields1703123456792'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add approval system fields
        await queryRunner.addColumn("event", new TableColumn({
            name: "requires_approval",
            type: "boolean",
            default: false,
        }));
        
        await queryRunner.addColumn("event", new TableColumn({
            name: "is_approved",
            type: "boolean",
            default: true,
        }));
        
        await queryRunner.addColumn("event", new TableColumn({
            name: "requested_by_user_id",
            type: "int",
            isNullable: true,
        }));
        
        await queryRunner.addColumn("event", new TableColumn({
            name: "approved_by_user_id",
            type: "int",
            isNullable: true,
        }));
        
        await queryRunner.addColumn("event", new TableColumn({
            name: "approval_notes",
            type: "text",
            isNullable: true,
        }));
        
        await queryRunner.addColumn("event", new TableColumn({
            name: "approved_at",
            type: "timestamp",
            isNullable: true,
        }));
        
        // Add auto-generated event fields
        await queryRunner.addColumn("event", new TableColumn({
            name: "is_auto_generated",
            type: "boolean",
            default: false,
        }));
        
        await queryRunner.addColumn("event", new TableColumn({
            name: "related_person_id",
            type: "int",
            isNullable: true,
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn("event", "related_person_id");
        await queryRunner.dropColumn("event", "is_auto_generated");
        await queryRunner.dropColumn("event", "approved_at");
        await queryRunner.dropColumn("event", "approval_notes");
        await queryRunner.dropColumn("event", "approved_by_user_id");
        await queryRunner.dropColumn("event", "requested_by_user_id");
        await queryRunner.dropColumn("event", "is_approved");
        await queryRunner.dropColumn("event", "requires_approval");
    }
}
