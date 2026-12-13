// Демонстрація пошуку книг за назвою, автором або жанром.
import prisma from '../src/config/database.js';
import { findBooks } from '../src/services/catalog.service.js';

try {
  // Об’єднуємо аргументи командного рядка в один пошуковий рядок.
  const query = process.argv.slice(2).join(' ');
  const books = await findBooks(query);

  console.log(`Знайдено книг: ${books.length}`);

  // Виводимо основну інформацію про знайдені книги у вигляді таблиці.
  console.table(
    books.map(book => ({
      ID: book.id,
      Назва: book.title,
      Автор: book.author.name,
      Жанр: book.genre.name
    }))
  );

} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
// У будь-якому випадку закриваємо з’єднання з БД.
} finally {
  await prisma.$disconnect();
}