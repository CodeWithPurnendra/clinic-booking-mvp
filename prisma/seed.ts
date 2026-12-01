import "dotenv/config";
import { prisma } from "../lib/prisma";

const DOCTORS = [
  {
    name: "Dr. Layla Al-Sabah",
    specialty: "Dermatologist & Laser Specialist",
    experience_years: 8,
    fee_kwd: 15.0,
    avatar_initials: "LA",
  },
  {
    name: "Dr. Tariq Al-Mutairi",
    specialty: "Dentist",
    experience_years: 6,
    fee_kwd: 10.0,
    avatar_initials: "TA",
  },
  {
    name: "Dr. Fatima Al-Kandari",
    specialty: "Cosmetic Dentist",
    experience_years: 12,
    fee_kwd: 17.0,
    avatar_initials: "FA",
  },
];

async function main() {
  for (const doc of DOCTORS) {
    const existing = await prisma.doctor.findFirst({
      where: { name: doc.name },
    });

    if (!existing) {
      await prisma.doctor.create({ data: doc });
    }
  }

  console.log("Doctors seeded successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });