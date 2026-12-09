import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

import prisma from '../../src/config/database.js';

import {
  placeOrder,
  changeOrderStatus,
  removeOrder
} from '../../src/services/order.service.js';

import {
  getCatalog
} from '../../src/repositories/catalog.repository.js';

import {
  findBooks
} from '../../src/services/catalog.service.js';

import {
  getGenreSalesReport
} from '../../src/services/analytics.service.js';

let edition;
let order;

const contacts = {
  customerName: 'Integration Test',
  customerPhone: '+380000000000',
  customerEmail: 'integration-test@example.com'
};

before(async () => {
  const [db] = await prisma.$queryRaw`
    SELECT current_database() AS name
  `;

  assert.equal(db.name, 'bookstore_test');

  edition = await prisma.edition.findUniqueOrThrow({
    where: { isbn: '9780000000002' }
  });
});

test('INSERT: Створення замовлення', async () => {
  order = await placeOrder({
    ...contacts,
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
    order.items[0].itemTotal.equals(edition.price.mul(2))
  );

  const updatedEdition = await prisma.edition.findUnique({
    where: { id: edition.id }
  });

  assert.equal(updatedEdition.stock, edition.stock - 2);
});

test('UPDATE: Опрацювання замовлення', async () => {
  const updated = await changeOrderStatus(
    order.id,
    'PROCESSING'
  );

  assert.equal(updated.status, 'PROCESSING');
});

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

test('SELECT 2: Пошук за назвою', async () => {
  const books = await findBooks('Кобзар');

  assert.ok(books.some(book => book.title === 'Кобзар'));
});

test('SELECT 2: Пошук за автором', async () => {
  const books = await findBooks('Франко');

  assert.ok(
    books.some(book => book.title === 'Захар Беркут')
  );
});

test('SELECT 2: Пошук за жанром', async () => {
  const books = await findBooks('Поезія');

  assert.ok(
    books.some(book => book.genre.name === 'Поезія')
  );
});

test('SELECT 2: Неіснуюча книга', async () => {
  const books = await findBooks('ABC123');

  assert.equal(books.length, 0);
});

test('SELECT 3: Аналітика продажів', async () => {
  const sale = await placeOrder({
    ...contacts,
    items: [{ editionId: edition.id, quantity: 2 }]
  });

  try {
    await changeOrderStatus(sale.id, 'PROCESSING');
    await changeOrderStatus(sale.id, 'COMPLETED');

    const report = await getGenreSalesReport(0);

    const poetry = report.find(
      row => row.genre === 'Поезія'
    );

    assert.ok(poetry);
    assert.equal(poetry.books_sold, 2);
    assert.equal(poetry.order_count, 1);
    assert.equal(poetry.revenue.toFixed(2), '900.00');

    const filtered = await getGenreSalesReport(1000);

    assert.ok(
      !filtered.some(row => row.genre === 'Поезія')
    );

  } finally {
    // Очищення власних тестових даних
    await prisma.$transaction([
      prisma.order.delete({
        where: { id: sale.id }
      }),
      prisma.edition.update({
        where: { id: edition.id },
        data: {
          stock: { increment: 2 }
        }
      })
    ]);
  }
});

after(async () => {
  await prisma.$disconnect();
});