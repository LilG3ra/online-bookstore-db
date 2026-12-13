# Онлайн-магазин друкованих книг

## Про проєкт

Курсова робота на тему «Онлайн-магазин друкованих книг». У межах роботи розроблено базу даних магазину та серверну частину для взаємодії з нею.

## Автор

- ПІБ: Грищенко Марина Володимирівна
- Група: ІМ-51

## Використані технології

- JavaScript (ES Modules)
- Node.js 22.23.3
- npm 10.9.9
- PostgreSQL 16.16
- Prisma ORM 6.19.3
- Prisma Client 6.19.3
- Prisma Studio 0.511.0
- Node.js Test Runner (node:test)
- Docker 29.10.1
- Docker Compose 5.8.1
- Git 2.56.1.windows.2
- Visual Studio Code 1.149.0
- Mermaid (ER-діаграма)

## Реалізовані сценарії

1. Створення замовлення з перевіркою залишків книг.
2. Зміна статусу замовлення.
3. Видалення скасованого замовлення.
4. Отримання каталогу доступних видань.
5. Пошук книг за назвою, автором або жанром.
6. Формування звіту про продажі за жанрами.

## Структура проєкту

- `src/config` — підключення до БД.
- `src/repositories` — операції з БД.
- `src/services` — бізнес-логіка.
- `prisma` — схема БД, міграції та початкові дані.
- `scripts` — запуск окремих сценаріїв.
- `test` — інтеграційні та модульні тести.
- `docs` — документація.

## Запуск

Для запуску через Docker необхідно встановити Git та Docker Desktop.

Клонувати репозиторій:

```cmd
git clone https://github.com/LilG3ra/online-bookstore-db.git
cd online-bookstore-db
```

Створити файл `.env` на основі `.env.example`:

```cmd
copy .env.example .env
```

За необхідності налаштувати параметри підключення до БД.

Запустити Docker Desktop та виконати:

```cmd
docker compose up --build -d
```

Перевірити стан контейнерів:

```cmd
docker compose ps -a
```

Переглянути результат роботи застосунку:

```cmd
docker compose logs app
```

При запуску застосовуються міграції, завантажуються початкові дані та виконується пошук книги.

Контейнер `app` після виконання скрипта завершує роботу зі статусом `Exited (0)`. Контейнер PostgreSQL продовжує працювати.

Зупинити контейнери:

```cmd
docker compose down
```

## Приклади використання

Пошук книги:

```cmd
docker compose run --rm app node scripts/demo-search.js "Маленький принц"
```

Створення замовлення:

```cmd
docker compose run --rm app node scripts/demo-order.js
```

Зміна статусу:

```cmd
docker compose run --rm app node scripts/demo-order-status.js 1 PROCESSING
```

Скасування замовлення:

```cmd
docker compose run --rm app node scripts/demo-order-status.js 1 CANCELLED
```

Видалення скасованого замовлення:

```cmd
docker compose run --rm app node scripts/demo-delete-order.js 1
```

ID замовлення необхідно вказувати відповідно до наявних записів у БД.

Аналітика продажів:

```cmd
docker compose run --rm app node scripts/demo-analytics.js
```

Аналітика з мінімальною виручкою 500 грн:

```cmd
docker compose run --rm app node scripts/demo-analytics.js 500
```

## Тестування

Для тестування використовується окрема база даних `bookstore_test`. Тестові дані створюються автоматично та видаляються після завершення тестів.

Перед запуском тестів необхідно запустити PostgreSQL та підготувати тестову базу даних.

Якщо тестова база ще не створена, виконати:

```cmd
docker compose exec postgres psql -U bookstore_user -d postgres -c "CREATE DATABASE bookstore_test;"
```

Застосувати міграції до тестової бази:

```cmd
docker compose run --rm -e DATABASE_URL="postgresql://bookstore_user:bookstore_password@postgres:5432/bookstore_test?schema=public" app npx prisma migrate deploy
```

У командах із параметрами підключення використовуються прикладові облікові дані. Якщо їх було змінено у `.env`, необхідно вказати відповідні значення.

### Запуск усіх тестів

Локально, за наявності Node.js та npm:

```cmd
npm ci
npx prisma generate
npm test
```

Запуск через Docker:

```cmd
docker compose build app
docker compose run --rm app npm test
```

### Запуск окремого тестового файлу

```cmd
docker compose run --rm -e DATABASE_URL="postgresql://bookstore_user:bookstore_password@postgres:5432/bookstore_test?schema=public" app node --test test/integration/bookstore.test.js
```

### Перевірка покриття коду

```cmd
npm run test:coverage
```

Або через Docker:

```cmd
docker compose run --rm app npm run test:coverage
```

Покриття розраховується лише для програмного коду в папці `src`. Мінімальний поріг покриття рядків становить 70%.

### Результати тестування

| Показник | Результат |
|---|---:|
| Інтеграційні тести | 14 |
| Модульні тести | 16 |
| Успішно пройдено | 30 |
| Помилки | 0 |
| Покриття рядків | 85,09% |
| Покриття розгалужень | 94,92% |
| Покриття функцій | 94,12% |

## Документація

- [Схема бази даних](https://github.com/LilG3ra/online-bookstore-db/blob/main/docs/schema.md)
- [SQL-запити](https://github.com/LilG3ra/online-bookstore-db/blob/main/docs/queries.md)
- [Результати тестування](https://github.com/LilG3ra/online-bookstore-db/blob/main/docs/test-results.txt)
- [Покриття коду](https://github.com/LilG3ra/online-bookstore-db/blob/main/docs/test-coverage.txt)

