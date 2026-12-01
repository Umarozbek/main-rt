import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy {

  private pool: Pool;

  constructor() {
    const isLocal = !process.env.DATABASE_URL?.includes('.render.com');
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ...(isLocal ? {} : { ssl: { rejectUnauthorized: false } }),
      connectionTimeoutMillis: 10000,
      max: 5,
    });

    const adapter = new PrismaPg(pool);

    super({ adapter });

    this.pool = pool;
  }

  async onModuleInit() {
    await this.$connect();
    console.log('PostgreSQL connected successfully!');
  }

  async onModuleDestroy() {
    await this.$disconnect();
    await this.pool.end();
  }
}
