import 'server-only'
import type { Prisma } from '@/generated/prisma/client'

/** Shared by the public gallery, dashboard order editor and reorder action. */
export const portfolioWhere = {
  status: 'PUBLISHED',
  coverImageId: { not: null },
  coverImage: { isNot: null },
} satisfies Prisma.ProjectWhereInput

export const portfolioOrderBy = [
  { portfolioOrder: { sort: 'asc', nulls: 'last' } },
  { publishedAt: 'desc' },
  { id: 'asc' },
] satisfies Prisma.ProjectOrderByWithRelationInput[]
