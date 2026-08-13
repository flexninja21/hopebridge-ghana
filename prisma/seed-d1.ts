import { PrismaClient } from "@prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";
import { getPlatformProxy } from "wrangler";
import { seedDatabase } from "./seed";

async function main() {
  const proxy = await getPlatformProxy({ persist: true });
  try {
    const db = (proxy.env as { DB: ConstructorParameters<typeof PrismaD1>[0] }).DB;
    const prisma = new PrismaClient({
      adapter: new PrismaD1(db),
    });
    await seedDatabase(prisma);
    await prisma.$disconnect();
  } finally {
    await proxy.dispose();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
