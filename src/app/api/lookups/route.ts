import { prisma } from "@/lib/db";

export async function GET() {
  const [regions, organs] = await Promise.all([
    prisma.region.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.organType.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);

  return Response.json({
    regions: regions.map((region) => ({
      id: region.id,
      name: region.name,
      capital: region.capital,
    })),
    organs: organs.map((organ) => ({
      id: organ.id,
      code: organ.code,
      name: organ.name,
      description: organ.description,
    })),
  });
}
