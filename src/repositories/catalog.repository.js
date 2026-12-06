import prisma from '../config/database.js';

export async function getCatalog(limit = 20, offset = 0) {
  return prisma.edition.findMany({
    where: {
      stock: { gt: 0 }
    },
    include: {
      book: true,
      publisher: true
    },
    orderBy: [
      { price: 'asc' },
      { id: 'asc' }
    ],
    take: limit,
    skip: offset
  });
}