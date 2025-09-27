import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddCalendarTokens1703123456793 implements MigrationInterface {
    name = 'AddCalendarTokens1703123456793'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumn("user", new TableColumn({
            name: "calendar_tokens",
            type: "jsonb",
            isNullable: true,
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn("user", "calendar_tokens");
    }
}
