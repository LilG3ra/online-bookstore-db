import prisma from '../config/database.js';

// Повертає доступні видання з інформацією про книгу та видавництво.
export async function getCatalog(limit = 20, offset = 0) {
  return prisma.edition.findMany({
    where: {
      // До каталогу потрапляють лише видання, які є в наявності.
      stock: { gt: 0 }
    },
    include: {
      book: true,
      publisher: true
    },
    orderBy: [
      // Сортуємо за зростанням ціни, а при однаковій ціні — за ID.
      { price: 'asc' },
      { id: 'asc' }
    ],
    take: limit,
    skip: offset
  });
}

// Шукає книги за назвою, автором або жанром без урахування регістру.
export async function searchBooks(query, limit = 20, offset = 0) {
  return prisma.book.findMany({
    where: {
      // Достатньо відповідності хоча б одному з трьох полів.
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
      // Разом із книгою повертаємо пов’язані записи автора та жанру.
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