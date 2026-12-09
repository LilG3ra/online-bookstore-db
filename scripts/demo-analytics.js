import prisma from '../src/config/database.js';
import {
  getGenreSalesReport
} from '../src/services/analytics.service.js';

try {
  const minRevenue = Number(process.argv[2] ?? 0);

  const report = await getGenreSalesReport(minRevenue);

  console.log('Звіт про продажі книг за жанрами:');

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
} finally {
  await prisma.$disconnect();
}