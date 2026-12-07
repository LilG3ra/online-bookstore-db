import prisma from '../src/config/database.js';
import { removeOrder } from '../src/services/order.service.js';

try {
  const orderId = Number(process.argv[2]);

  const result = await removeOrder(orderId);

  console.log('Замовлення успішно видалено');
  console.log(result);

} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}