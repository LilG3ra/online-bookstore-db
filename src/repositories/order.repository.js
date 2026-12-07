import prisma from '../config/database.js';

export async function createOrder(data) {
  return prisma.$transaction(async (tx) => {
    if (data.userId != null) {
      const user = await tx.user.findUnique({
        where: { id: data.userId }
      });

      if (!user) {
        throw new Error('Користувача не знайдено');
      }
    }

    const order = await tx.order.create({
      data: {
        userId: data.userId,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail
      }
    });

    for (const item of data.items) {
      const updated = await tx.edition.updateMany({
        where: {
          id: item.editionId,
          stock: { gte: item.quantity }
        },
        data: {
          stock: { decrement: item.quantity }
        }
      });

      if (updated.count === 0) {
        throw new Error(
          `Видання ${item.editionId} відсутнє або недостатньо примірників`
        );
      }

      const edition = await tx.edition.findUniqueOrThrow({
        where: { id: item.editionId }
      });

      await tx.orderItem.create({
        data: {
          orderId: order.id,
          editionId: item.editionId,
          quantity: item.quantity,
          priceSnapshot: edition.price,
          itemTotal: edition.price.mul(item.quantity)
        }
      });
    }

    return tx.order.findUniqueOrThrow({
      where: { id: order.id },
      include: { items: true }
    });
  });
}