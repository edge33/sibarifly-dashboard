import { loadEnvFile } from 'node:process';
import {
  defineConfig,
  postgres18,
  postgresDriver,
  prisma7Schema
} from '@prisma/orm-postgres/config';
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
    contract: prisma7Schema('prisma/schema.prisma', {
      requiredCapabilities: [...postgres18, ...postgresDriver]
    }),
    output: 'src/prisma',
    db: { connection: process.env.DIRECT_URL ?? process.env.DATABASE_URL }
  })
});
