import { loadEnvFile } from 'node:process';
import { defineConfig } from '@prisma/orm-postgres/config';
import { definePrismaConfig } from 'prisma/config';

try {
  loadEnvFile();
} catch (error) {
  // Build and deployment environments can supply variables without a .env file.
  if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) {
    throw error;
  }
}

export default definePrismaConfig({
  orm: defineConfig({
    contract: 'prisma/schema.prisma',
    output: 'src/prisma',
    db: { connection: process.env.DIRECT_URL ?? process.env.DATABASE_URL }
  })
});
