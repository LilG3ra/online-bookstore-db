import prisma from '../config/database.js';

// Формує звіт продажів за жанрами за допомогою SQL-запиту.
// CTE genre_sales групує завершені замовлення за жанрами та підраховує кількість
// унікальних замовлень, проданих книг і виручку з зафіксованих сум позицій.
// HAVING відбирає жанри з потрібною мінімальною виручкою; DENSE_RANK визначає місце
// жанру за виручкою (однакова виручка дає однаковий ранг).
export async function getSalesByGenre(minRevenue = 0) {
  // Prisma передає minRevenue як параметр SQL-запиту, а не як частину SQL-коду.
  return prisma.$queryRaw`
    WITH genre_sales AS (
      SELECT
        g.name AS genre,
        COUNT(DISTINCT o.id)::int AS order_count,
        SUM(oi.quantity)::int AS books_sold,
        SUM(oi."itemTotal") AS revenue

      FROM "Order" o
      JOIN "OrderItem" oi ON o.id = oi."orderId"
      JOIN "Edition" e ON oi."editionId" = e.id
      JOIN "Book" b ON e."bookId" = b.id
      JOIN "Genre" g ON b."genreId" = g.id

      WHERE o.status = 'COMPLETED'

      GROUP BY g.id, g.name

      HAVING SUM(oi."itemTotal") >= ${minRevenue}::numeric
    )

    SELECT
      *,
      DENSE_RANK() OVER (
        ORDER BY revenue DESC
      )::int AS ranking

    FROM genre_sales
    ORDER BY revenue DESC, genre ASC
  `;
}