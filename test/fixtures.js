import { randomUUID, randomInt } from 'node:crypto';
import prisma from '../src/config/database.js';

// Створює незалежний набір тестових записів для інтеграційних тестів.
export async function createFixture() {
  const [db] = await prisma.$queryRaw`
    SELECT current_database() AS name
  `;

  // Захист від випадкового запуску тестів у робочій базі даних.
  if (db.name !== 'bookstore_test') {
    throw new Error('Тести дозволено запускати лише у bookstore_test');
  }

  // Унікальна мітка дозволяє відрізняти дані різних запусків тестів.
  const tag = randomUUID();

  const fixture = await prisma.$transaction(async tx => {
    const author = await tx.author.create({
      data: { name: `Test Author ${tag}` }
    });

    const genre = await tx.genre.create({
      data: { name: `Test Genre ${tag}` }
    });

    const publisher = await tx.publisher.create({
      data: { name: `Test Publisher ${tag}` }
    });

    const book = await tx.book.create({
      data: {
        title: `Test Book ${tag}`,
        authorId: author.id,
        genreId: genre.id
      }
    });

    // Створюємо доступне видання з 20 примірниками.
    const edition = await tx.edition.create({
      data: {
        bookId: book.id,
        publisherId: publisher.id,
        isbn: `978${randomInt(1000000000, 10000000000)}`,
        year: 2026,
        price: 450,
        stock: 20
      }
    });

    // Окреме видання з нульовим залишком потрібне для перевірки відмови в замовленні.
    const unavailable = await tx.edition.create({
      data: {
        bookId: book.id,
        publisherId: publisher.id,
        isbn: `978${randomInt(1000000000, 10000000000)}`,
        year: 2026,
        price: 450,
        stock: 0
      }
    });

    return {
      author,
      genre,
      publisher,
      book,
      edition,
      unavailable
    };
  });

  return {
    ...fixture,
    contacts: {
      customerName: `Test Customer ${tag}`,
      customerPhone: '+380000000000',
      customerEmail: `${tag}@example.com`
    }
  };
}

// Видаляє тільки записи, створені конкретною тестовою фікстурою.
export async function cleanupFixture(fixture) {
  if (!fixture) return;

  await prisma.$transaction(async tx => {
    // Спочатку видаляємо замовлення, потім видання та решту пов’язаних записів,
    // щоб не порушувати обмеження зовнішніх ключів.
    await tx.order.deleteMany({
      where: {
        customerName: fixture.contacts.customerName
      }
    });

    await tx.edition.deleteMany({
      where: { bookId: fixture.book.id }
    });

    await tx.book.delete({
      where: { id: fixture.book.id }
    });

    await tx.author.delete({
      where: { id: fixture.author.id }
    });

    await tx.genre.delete({
      where: { id: fixture.genre.id }
    });

    await tx.publisher.delete({
      where: { id: fixture.publisher.id }
    });
  });
}