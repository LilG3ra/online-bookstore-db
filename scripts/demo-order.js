// Демонстрація оформлення гостьового замовлення.
import prisma from '../src/config/database.js';
import { placeOrder } from '../src/services/order.service.js';

try {
  // Знаходимо конкретне видання за ISBN для демонстраційного замовлення.
  const edition = await prisma.edition.findUniqueOrThrow({
    where: { isbn: '9789660398504' }
  });

  // Передаємо контактні дані покупця та замовляємо два примірники.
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
// У будь-якому випадку закриваємо з’єднання з БД.
} finally {
  await prisma.$disconnect();
}