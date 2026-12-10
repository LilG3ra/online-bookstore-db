# SQL-запити

## Аналітичний запит: статистика продажів за жанрами

### Бізнес-питання

Книги яких жанрів приносять магазину найбільше виручки та яка
кількість книг кожного жанру була продана?

### SQL-запит

```sql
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
    HAVING SUM(oi."itemTotal") >= $1::numeric
)
SELECT *,
    DENSE_RANK() OVER (ORDER BY revenue DESC)::int AS ranking
FROM genre_sales
ORDER BY revenue DESC, genre ASC;
```

### Пояснення запиту

- JOIN використовується для отримання інформації про замовлення,
  видання, книги та їхні жанри.
- WHERE відбирає тільки завершені замовлення, оскільки скасовані
  або ще не опрацьовані замовлення не повинні враховуватись у виручці.
- GROUP BY групує результати за жанрами.
- COUNT(DISTINCT o.id) підраховує кількість унікальних замовлень.
- SUM(oi.quantity) підраховує кількість проданих книг.
- SUM(oi."itemTotal") визначає загальну виручку.
- HAVING дозволяє відфільтрувати жанри за мінімальною виручкою.
- WITH використовується для збереження проміжного результату запиту.
- DENSE_RANK() визначає місце кожного жанру за виручкою.
- ORDER BY сортує результати від найбільшої виручки до найменшої.

Параметр $1 відповідає мінімальній сумі виручки, яку передає
користувач при запуску скрипта. У коді він передається через
Prisma $queryRaw.

### Приклад результату

| Місце | Жанр | Замовлень | Продано книг | Виручка, грн |
|---|---|---|---|---|
| 1 | Поезія | 1 | 2 | 900.00 |

У базі даних було завершене замовлення на дві книги жанру
«Поезія» вартістю 450 грн за одну книгу. Загальна виручка
становила 900 грн.

### Перевірка запиту

Запуск без обмеження мінімальної виручки:

```bash
node scripts/demo-analytics.js
```

Запуск з мінімальною виручкою 500 грн:

```bash
node scripts/demo-analytics.js 500
```

Запуск з мінімальною виручкою 1000 грн:

```bash
node scripts/demo-analytics.js 1000
```

| Мінімальна виручка | Результат |
|---|---|
| 0 грн | Поезія — 900 грн |
| 500 грн | Поезія — 900 грн |
| 1000 грн | Результати відсутні |

### Реалізація

Запит реалізований у файлі `src/repositories/analytics.repository.js`:

[https://github.com/LilG3ra/online-bookstore-db/blob/main/src/repositories/analytics.repository.js](https://github.com/LilG3ra/online-bookstore-db/blob/main/src/repositories/analytics.repository.js)