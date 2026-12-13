// Демонстрація видалення скасованого замовлення.
import prisma from '../src/config/database.js';
import { removeOrder } from '../src/services/order.service.js';

try {
  // Отримуємо ID замовлення з першого аргументу командного рядка.
  const orderId = Number(process.argv[2]);

  const result = await removeOrder(orderId);

  console.log('Замовлення успішно видалено');
  console.log(result);

} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
// У будь-якому випадку закриваємо з’єднання з БД.
} finally {
  await prisma.$disconnect();
}