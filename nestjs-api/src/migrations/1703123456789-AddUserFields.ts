import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUserFields1703123456789 implements MigrationInterface {
    name = 'AddUserFields1703123456789'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "last_name" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "father_name" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "father_name"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "last_name"`);
    }
}
