import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

import prisma from '../../src/config/database.js';
import { placeOrder } from '../../src/services/order.service.js';

import {
  createFixture,
  cleanupFixture
} from '../fixtures.js';

let fixture;

before(async () => {
  fixture = await createFixture();
});

test('UC04-S02: Недостатньо книг та ROLLBACK', async () => {
  const available = fixture.edition;
  const unavailable = fixture.unavailable;

  assert.ok(available.stock > 0);
  assert.ok(available.id < unavailable.id);

  const orderFilter = {
    customerName: fixture.contacts.customerName
  };

  const itemFilter = {
    order: orderFilter
  };

  const ordersBefore = await prisma.order.count({
    where: orderFilter
  });

  const itemsBefore = await prisma.orderItem.count({
    where: itemFilter
  });

  await assert.rejects(
    () => placeOrder({
      ...fixture.contacts,
      items: [
        {
          editionId: available.id,
          quantity: 1
        },
        {
          editionId: unavailable.id,
          quantity: unavailable.stock + 1
        }
      ]
    }),
    /недостатньо примірників/i
  );

  const editionAfter = await prisma.edition.findUniqueOrThrow({
    where: { id: available.id }
  });

  assert.equal(editionAfter.stock, available.stock);

  assert.equal(
    await prisma.order.count({ where: orderFilter }),
    ordersBefore
  );

  assert.equal(
    await prisma.orderItem.count({ where: itemFilter }),
    itemsBefore
  );
});

test('UC04-S03: Некоректна кількість', async () => {
  await assert.rejects(
    () => placeOrder({
      ...fixture.contacts,
      items: [
        {
          editionId: fixture.edition.id,
          quantity: -2
        }
      ]
    }),
    /Некоректна кількість книг/
  );
});

test('UC04-S04: Відсутні контактні дані', async () => {
  await assert.rejects(
    () => placeOrder({
      customerName: '',
      customerPhone: '',
      items: [
        {
          editionId: fixture.edition.id,
          quantity: 1
        }
      ]
    }),
    /Необхідно вказати контактні дані/
  );
});

test('Порожнє замовлення', async () => {
  await assert.rejects(
    () => placeOrder({
      ...fixture.contacts,
      items: []
    }),
    /Замовлення не може бути порожнім/
  );
});

after(async () => {
  try {
    await cleanupFixture(fixture);
  } finally {
    await prisma.$disconnect();
  }
});