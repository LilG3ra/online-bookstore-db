import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import prisma from '../../src/config/database.js';
import { placeOrder } from '../../src/services/order.service.js';

const contacts = {
  customerName: 'Тестовий покупець',
  customerPhone: '+380501234567'
};

test('UC04-S02: Недостатньо книг та ROLLBACK', async () => {
  const available = await prisma.edition.findUniqueOrThrow({
    where: { isbn: '9780000000002' }
  });

  const unavailable = await prisma.edition.findUniqueOrThrow({
    where: { isbn: '9780000000033' }
  });

  assert.ok(available.stock > 0);
  assert.ok(available.id < unavailable.id);

  const ordersBefore = await prisma.order.count();
  const itemsBefore = await prisma.orderItem.count();

  await assert.rejects(
    () => placeOrder({
      ...contacts,
      items: [
        { editionId: available.id, quantity: 1 },
        {
          editionId: unavailable.id,
          quantity: unavailable.stock + 1
        }
      ]
    }),
    /недостатньо примірників/
  );

  const editionAfter = await prisma.edition.findUniqueOrThrow({
    where: { id: available.id }
  });

  assert.equal(editionAfter.stock, available.stock);
  assert.equal(await prisma.order.count(), ordersBefore);
  assert.equal(await prisma.orderItem.count(), itemsBefore);
});

test('UC04-S03: Некоректна кількість', async () => {
  await assert.rejects(
    () => placeOrder({
      ...contacts,
      items: [{ editionId: 1, quantity: -2 }]
    }),
    /Некоректна кількість книг/
  );
});

test('UC04-S04: Відсутні контактні дані', async () => {
  await assert.rejects(
    () => placeOrder({
      customerName: '',
      customerPhone: '',
      items: [{ editionId: 1, quantity: 1 }]
    }),
    /Необхідно вказати контактні дані/
  );
});

test('Порожнє замовлення', async () => {
  await assert.rejects(
    () => placeOrder({
      ...contacts,
      items: []
    }),
    /Замовлення не може бути порожнім/
  );
});

after(async () => {
  await prisma.$disconnect();
});