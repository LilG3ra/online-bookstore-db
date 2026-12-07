import prisma from '../src/config/database.js';
import { changeOrderStatus } from '../src/services/order.service.js';

try {
  const orderId = Number(process.argv[2]);
  const newStatus = process.argv[3];

  const order = await changeOrderStatus(
    orderId,
    newStatus
  );

  console.log('Статус замовлення оновлено:');
  console.log(JSON.stringify(order, null, 2));

} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}