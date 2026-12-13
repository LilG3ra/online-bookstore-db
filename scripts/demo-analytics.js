// Демонстрація аналітичного звіту продажів за жанрами.
import prisma from '../src/config/database.js';
import {
  getGenreSalesReport
} from '../src/services/analytics.service.js';

try {
  // Читаємо мінімальну виручку з аргументу командного рядка; за замовчуванням — 0.
  const minRevenue = Number(process.argv[2] ?? 0);

  const report = await getGenreSalesReport(minRevenue);

  console.log('Звіт про продажі книг за жанрами:');

  // Форматуємо результати звіту у вигляді таблиці; виручку показуємо до копійок.
  console.table(
    report.map(row => ({
      'Місце': row.ranking,
      'Жанр': row.genre,
      'Замовлень': row.order_count,
      'Продано книг': row.books_sold,
      'Виручка, грн': row.revenue.toFixed(2)
    }))
  );

} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
// У будь-якому випадку закриваємо з’єднання з БД.
} finally {
  await prisma.$disconnect();
}