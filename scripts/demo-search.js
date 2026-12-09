import prisma from '../src/config/database.js';
import { findBooks } from '../src/services/catalog.service.js';

try {
  const query = process.argv.slice(2).join(' ');
  const books = await findBooks(query);

  console.log(`Знайдено книг: ${books.length}`);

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
} finally {
  await prisma.$disconnect();
}