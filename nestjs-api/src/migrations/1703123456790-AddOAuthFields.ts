import { MigrationInterface, QueryRunner } from "typeorm";

export class AddOAuthFields1703123456790 implements MigrationInterface {
    name = 'AddOAuthFields1703123456790'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "oauth_provider" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "oauth_id" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "oauth_id"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "oauth_provider"`);
    }
}
