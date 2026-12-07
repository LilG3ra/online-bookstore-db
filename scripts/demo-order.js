import prisma from '../src/config/database.js';
import { placeOrder } from '../src/services/order.service.js';

try {
  const edition = await prisma.edition.findUniqueOrThrow({
    where: { isbn: '9780000000002' }
  });

  const order = await placeOrder({
    customerName: 'Тестовий покупець',
    customerPhone: '+380501234567',
    items: [
      {
        editionId: edition.id,
        quantity: 2
      }
    ]
  });

  console.log('Замовлення створено:');
  console.dir(order, { depth: null });

} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}