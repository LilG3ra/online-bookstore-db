require('dotenv').config();

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.$transaction(async (tx) => {
    const data = [
      {
        author: 'Тарас Шевченко',
        genre: 'Поезія',
        publisher: 'Фоліо',
        title: 'Кобзар',
        isbn: '9780000000002',
        year: 2024,
        price: 450,
        stock: 20
      },
      {
        author: 'Іван Франко',
        genre: 'Класика',
        publisher: 'Фоліо',
        title: 'Захар Беркут',
        isbn: '9780000000019',
        year: 2023,
        price: 320,
        stock: 15
      },
      {
        author: 'Леся Українка',
        genre: 'Драматургія',
        publisher: 'Ранок',
        title: 'Лісова пісня',
        isbn: '9780000000026',
        year: 2024,
        price: 280,
        stock: 10
      },
      {
        author: 'Іван Багряний',
        genre: 'Пригоди',
        publisher: 'Ранок',
        title: 'Тигролови',
        isbn: '9780000000033',
        year: 2025,
        price: 390,
        stock: 0
      }
    ];

    for (const item of data) {
      let author = await tx.author.findFirst({
        where: { name: item.author }
      });

      if (!author) {
        author = await tx.author.create({
          data: { name: item.author }
        });
      }

      const genre = await tx.genre.upsert({
        where: { name: item.genre },
        update: {},
        create: { name: item.genre }
      });

      const publisher = await tx.publisher.upsert({
        where: { name: item.publisher },
        update: {},
        create: { name: item.publisher }
      });

      let book = await tx.book.findFirst({
        where: {
          title: item.title,
          authorId: author.id
        }
      });

      if (!book) {
        book = await tx.book.create({
          data: {
            title: item.title,
            authorId: author.id,
            genreId: genre.id
          }
        });
      }

      await tx.edition.upsert({
        where: { isbn: item.isbn },
        update: {},
        create: {
          bookId: book.id,
          publisherId: publisher.id,
          isbn: item.isbn,
          year: item.year,
          price: item.price,
          stock: item.stock
        }
      });
    }

    await tx.user.upsert({
      where: { email: 'customer@example.com' },
      update: {},
      create: {
        name: 'Тестовий покупець',
        email: 'customer@example.com'
      }
    });
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });