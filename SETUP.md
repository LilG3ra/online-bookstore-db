Інструкція запуску курсової роботи

1. Підготовка

Встановити Git та Docker Desktop. Для перегляду бази через Prisma Studio додатково потрібен Node.js 22.

Запустити Docker Desktop і відкрити CMD.

2. Завантаження проєкту

git clone https://github.com/LilG3ra/online-bookstore-db.git
cd online-bookstore-db
copy .env.example .env

Якщо проєкт уже завантажений, достатньо відкрити його папку в CMD. Наявний файл .env перезаписувати не потрібно.

3. Запуск

docker compose up --build -d
docker compose ps -a
docker compose logs app

Під час запуску автоматично створюються таблиці, додаються початкові дані та виконується пошук книги.

Контейнер bookstore-postgres повинен працювати, а bookstore-app після виконання скрипта завершується зі статусом Exited (0).

4. Перевірка функціоналу

Пошук книги:

docker compose run --rm app node scripts/demo-search.js "Маленький принц"

Створення замовлення:

docker compose run --rm app node scripts/demo-order.js

Зміна статусу:

docker compose run --rm app node scripts/demo-order-status.js 1 PROCESSING
docker compose run --rm app node scripts/demo-order-status.js 1 COMPLETED

Звіт про продажі:

docker compose run --rm app node scripts/demo-analytics.js

Для перевірки скасування створити ще одне замовлення:

docker compose run --rm app node scripts/demo-order.js
docker compose run --rm app node scripts/demo-order-status.js 2 CANCELLED
docker compose run --rm app node scripts/demo-delete-order.js 2

Замість 1 і 2 необхідно вказати фактичні ID створених замовлень.

5. Перегляд бази даних

За наявності Node.js виконати в окремому вікні CMD у папці проєкту:

npm ci
npx prisma generate
npx prisma studio

Prisma Studio відкривається за адресою http://localhost:5555. Для перегляду змін у замовленнях використовуються таблиці Order, OrderItem та Edition.

6. Тестування

Створити окрему тестову базу, якщо вона ще не існує:

docker compose exec postgres psql -U bookstore_user -d postgres -c "CREATE DATABASE bookstore_test;"

Застосувати міграції:

docker compose run --rm -e DATABASE_URL="postgresql://bookstore_user:your_password@postgres:5432/bookstore_test?schema=public" app npx prisma migrate deploy

Якщо пароль у .env змінювався, вказати його замість your_password.

Запустити тести:

docker compose run --rm app npm test

Перевірити покриття коду:

docker compose run --rm app npm run test:coverage

Очікуваний результат: 30 успішних тестів. Мінімальний поріг покриття рядків становить 70%.

7. Завершення роботи

Для зупинки Prisma Studio натиснути Ctrl + C у відповідному вікні CMD.

docker compose down

Дані в PostgreSQL залишаються збереженими.
