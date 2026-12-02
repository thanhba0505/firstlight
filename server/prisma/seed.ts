import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  // Firstlight auto-provisions default workspaces per user on first SSO sign-in.
  // Keep seed idempotent and non-destructive for local development.
  await prisma.$queryRaw`SELECT 1`;
  console.log('Firstlight local database seed check complete.');
}

main()
  .catch((error: unknown) => {
    console.error('Firstlight seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
