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

export async function updateOrderStatus(
  orderId, newStatus, allowedFrom
) {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.order.updateMany({
      where: {
        id: orderId,
        status: { in: allowedFrom }
      },
      data: {
        status: newStatus
      }
    });

    if (updated.count === 0) {
      const order = await tx.order.findUnique({
        where: { id: orderId }
      });

      if (!order) {
        throw new Error('Замовлення не знайдено');
      }

      throw new Error('Недопустима зміна статусу');
    }

    if (newStatus === 'CANCELLED') {
      const items = await tx.orderItem.findMany({
        where: { orderId },
        orderBy: { editionId: 'asc' }
      });

      for (const item of items) {
        await tx.edition.update({
          where: { id: item.editionId },
          data: {
            stock: { increment: item.quantity }
          }
        });
      }
    }

    return tx.order.findUniqueOrThrow({
      where: { id: orderId },
      include: { items: true }
    });
  });
}

export async function deleteOrder(orderId) {
  const deleted = await prisma.order.deleteMany({
    where: {
      id: orderId,
      status: 'CANCELLED'
    }
  });

  if (deleted.count === 0) {
    throw new Error(
      'Замовлення не знайдено або воно не скасоване'
    );
  }

  return {
    orderId,
    deleted: true
  };
}

export async function searchBooks(query, limit = 20, offset = 0) {
  return prisma.book.findMany({
    where: {
      OR: [
        {
          title: {
            contains: query,
            mode: 'insensitive'
          }
        },
        {
          author: {
            name: {
              contains: query,
              mode: 'insensitive'
            }
          }
        },
        {
          genre: {
            name: {
              contains: query,
              mode: 'insensitive'
            }
          }
        }
      ]
    },
    include: {
      author: true,
      genre: true
    },
    orderBy: [
      { title: 'asc' },
      { id: 'asc' }
    ],
    take: limit,
    skip: offset
  });
}