
require('dotenv').config();

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.$transaction(async (tx) => {
    const data = [
      {
        author: 'Антуан де Сент-Екзюпері',
        genre: 'Філософська казка',
        publisher: 'Фоліо',
        title: 'Маленький принц',
        isbn: '9789660398504',
        year: 2026,
        price: 160,
        stock: 25
      },
      {
        author: 'Гарпер Лі',
        genre: 'Соціальний роман',
        publisher: 'Stone Publishing',
        title: 'Вбити пересмішника',
        isbn: '9786178750244',
        year: 2026,
        price: 600,
        stock: 15
      },
      {
        author: 'Сюзанна Коллінз',
        genre: 'Антиутопія',
        publisher: 'BookChef',
        title: 'Голодні ігри',
        isbn: '9786175482254',
        year: 2024,
        price: 300,
        stock: 30
      },
      {
        author: 'Денніс Лігейн',
        genre: 'Психологічний трилер',
        publisher: 'КСД',
        title: 'Острів проклятих',
        isbn: '9786171500549',
        year: 2023,
        price: 415,
        stock: 12
      },
      {
        author: 'Ден Браун',
        genre: 'Детективний трилер',
        publisher: 'КСД',
        title: 'Код да Вінчі',
        isbn: '9786171502796',
        year: 2024,
        price: 490,
        stock: 20
      },
      {
        author: 'Джоан Ролінґ',
        genre: 'Фентезі',
        publisher: 'А-БА-БА-ГА-ЛА-МА-ГА',
        title: 'Гаррі Поттер і філософський камінь',
        isbn: '9789667047399',
        year: 2025,
        price: 425,
        stock: 40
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
        update: {
          price: item.price
        },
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
