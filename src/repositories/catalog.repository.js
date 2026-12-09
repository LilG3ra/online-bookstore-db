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

export async function searchBooks(query, limit = 20, offset = 0) {
  return prisma.book.findMany({
    where: {
      OR: [
        {
          title: {
            contains: query,
            mode: 'insensitive'
          }
        },
        {
          author: {
            name: {
              contains: query,
              mode: 'insensitive'
            }
          }
        },
        {
          genre: {
            name: {
              contains: query,
              mode: 'insensitive'
            }
          }
        }
      ]
    },
    include: {
      author: true,
      genre: true
    },
    orderBy: [
      { title: 'asc' },
      { id: 'asc' }
    ],
    take: limit,
    skip: offset
  });
}