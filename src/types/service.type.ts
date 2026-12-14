/** Mirrors the `Service` model in `prisma/schema/service.prisma`. */
export interface Service {
  id: string;
  name: string;
  description: string | null;
  requiredSkill: string;
  /** Prisma Decimal is serialized as a string. */
  basePriceAmount: string;
  estimatedDurationMinutes: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
