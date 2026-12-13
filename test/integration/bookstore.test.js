// Інтеграційні тести перевіряють бізнес-сценарії на реальній тестовій PostgreSQL.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

import prisma from '../../src/config/database.js';

import {
  createFixture,
  cleanupFixture
} from '../fixtures.js';

import {
  placeOrder,
  changeOrderStatus,
  removeOrder
} from '../../src/services/order.service.js';

import {
  getCatalog,
  findBooks
} from '../../src/services/catalog.service.js';

import {
  getGenreSalesReport
} from '../../src/services/analytics.service.js';

let fixture;
let edition;
let order;

// Перед тестами створюємо спільний набір даних.
before(async () => {
  fixture = await createFixture();
  edition = fixture.edition;
});

// Перевіряємо гостьове оформлення, фіксацію ціни, суму позиції та списання залишку.
test('INSERT: Створення замовлення', async () => {
  order = await placeOrder({
    ...fixture.contacts,
    items: [
      {
        editionId: edition.id,
        quantity: 2
      }
    ]
  });

  assert.equal(order.status, 'PENDING');
  assert.equal(order.userId, null);
  assert.equal(order.items.length, 1);
  assert.equal(order.items[0].quantity, 2);

  assert.ok(
    order.items[0].priceSnapshot.equals(edition.price)
  );

  assert.ok(
    order.items[0].itemTotal.equals(edition.price.mul(2))
  );

  const updatedEdition = await prisma.edition.findUnique({
    where: { id: edition.id }
  });

  assert.equal(updatedEdition.stock, edition.stock - 2);
});

// Перевіряємо допустимий перехід PENDING → PROCESSING.
test('UPDATE: Опрацювання замовлення', async () => {
  const updated = await changeOrderStatus(
    order.id,
    'PROCESSING'
  );

  assert.equal(updated.status, 'PROCESSING');
});

// Перевіряємо скасування та відновлення початкового залишку.
test('UPDATE: Скасування та повернення книг', async () => {
  const updated = await changeOrderStatus(
    order.id,
    'CANCELLED'
  );

  assert.equal(updated.status, 'CANCELLED');

  const restored = await prisma.edition.findUnique({
    where: { id: edition.id }
  });

  assert.equal(restored.stock, edition.stock);
});

// Перевіряємо, що видаляється і саме замовлення, і всі його позиції.
test('DELETE: Каскадне видалення замовлення', async () => {
  const result = await removeOrder(order.id);

  assert.equal(result.deleted, true);

  const deletedOrder = await prisma.order.findUnique({
    where: { id: order.id }
  });

  assert.equal(deletedOrder, null);

  const items = await prisma.orderItem.count({
    where: { orderId: order.id }
  });

  assert.equal(items, 0);
});

// Каталог має містити лише наявні видання, відсортовані за ціною.
test('SELECT 1: Каталог доступних книг', async () => {
  const catalog = await getCatalog();

  assert.ok(catalog.length > 0);
  assert.ok(catalog.every(item => item.stock > 0));

  for (let i = 1; i < catalog.length; i++) {
    assert.ok(
      catalog[i - 1].price.lte(catalog[i].price)
    );
  }
});

// Наступні тести перевіряють пошук за назвою, автором, жанром і відсутність результатів.
test('SELECT 2: Пошук за назвою', async () => {
  const books = await findBooks(fixture.book.title);

  assert.ok(
    books.some(book => book.id === fixture.book.id)
  );
});

test('SELECT 2: Пошук за автором', async () => {
  const books = await findBooks(fixture.author.name);

  assert.ok(
    books.some(book => book.id === fixture.book.id)
  );
});

test('SELECT 2: Пошук за жанром', async () => {
  const books = await findBooks(fixture.genre.name);

  assert.ok(
    books.some(book => book.genre.id === fixture.genre.id)
  );
});

test('SELECT 2: Неіснуюча книга', async () => {
  const books = await findBooks(
    `${fixture.book.title}-not-found`
  );

  assert.equal(books.length, 0);
});

// Створюємо завершений продаж та перевіряємо підсумкову статистику жанру.
test('SELECT 3: Аналітика продажів', async () => {
  const sale = await placeOrder({
    ...fixture.contacts,
    items: [
      {
        editionId: edition.id,
        quantity: 2
      }
    ]
  });

  await changeOrderStatus(sale.id, 'PROCESSING');
  await changeOrderStatus(sale.id, 'COMPLETED');

  const report = await getGenreSalesReport(0);

  const genreSales = report.find(
    row => row.genre === fixture.genre.name
  );

  assert.ok(genreSales);
  assert.equal(genreSales.books_sold, 2);
  assert.equal(genreSales.order_count, 1);

  const expectedRevenue = edition.price.mul(2);

  assert.ok(
    genreSales.revenue.equals(expectedRevenue)
  );

  // Перевіряємо, що фільтр мінімальної виручки відкидає жанр з меншою сумою продажів.
  const filtered = await getGenreSalesReport(
    expectedRevenue.toNumber() + 1
  );

  assert.ok(
    !filtered.some(
      row => row.genre === fixture.genre.name
    )
  );
});

// Після тестів очищуємо тестові записи і закриваємо з’єднання з БД.
after(async () => {
  try {
    await cleanupFixture(fixture);
  } finally {
    await prisma.$disconnect();
  }
});