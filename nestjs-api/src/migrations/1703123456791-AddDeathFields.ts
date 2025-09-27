import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddDeathFields1703123456791 implements MigrationInterface {
    name = 'AddDeathFields1703123456791'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumn("people", new TableColumn({
            name: "is_deceased",
            type: "boolean",
            default: false,
        }));
        
        await queryRunner.addColumn("people", new TableColumn({
            name: "death_date",
            type: "date",
            isNullable: true,
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn("people", "death_date");
        await queryRunner.dropColumn("people", "is_deceased");
    }
}
