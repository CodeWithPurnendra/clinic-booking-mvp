import "dotenv/config";
import { prisma } from "../lib/prisma";

async function main() {
  const doctors = await prisma.doctor.findMany();
  console.table(doctors);
}

main().finally(() => prisma.$disconnect());