import prisma from '../config/database.js';

// Створює замовлення, резервує книги та записує позиції замовлення в одній транзакції.
// Якщо будь-яка операція завершується помилкою, зміни автоматично скасовуються (ROLLBACK).
export async function createOrder(data) {
  return prisma.$transaction(async (tx) => {
    // Перевіряємо існування користувача, якщо він зареєстрований; гостьове замовлення дозволено.
    if (data.userId != null) {
      const user = await tx.user.findUnique({
        where: { id: data.userId }
      });

      if (!user) {
        throw new Error('Користувача не знайдено');
      }
    }

    // Спочатку створюємо основний запис замовлення з контактами покупця.
    const order = await tx.order.create({
      data: {
        userId: data.userId,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail
      }
    });

    // Для кожної позиції зменшуємо залишок лише за умови, що книг достатньо.
    // Перевірка та списання виконуються одним запитом, щоб уникнути продажу понад залишок.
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

      // Якщо жоден запис не оновився, видання відсутнє або книг недостатньо.
      if (updated.count === 0) {
        throw new Error(
          `Видання ${item.editionId} відсутнє або недостатньо примірників`
        );
      }

      const edition = await tx.edition.findUniqueOrThrow({
        where: { id: item.editionId }
      });

      // Фіксуємо ціну на момент замовлення та обчислюємо суму позиції.
      // Подальша зміна ціни видання не змінить історію замовлення.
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

// Оновлює статус замовлення та за потреби повертає книги на склад у транзакції.
export async function updateOrderStatus(
  orderId, newStatus, allowedFrom
) {
  return prisma.$transaction(async (tx) => {
    // Оновлення дозволено лише з початкових статусів, переданих сервісом.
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
      // Розрізняємо відсутність замовлення та заборонений перехід статусу.
      const order = await tx.order.findUnique({
        where: { id: orderId }
      });

      if (!order) {
        throw new Error('Замовлення не знайдено');
      }

      throw new Error('Недопустима зміна статусу');
    }

    // При скасуванні повертаємо зарезервовану кількість кожного видання на склад.
    // Сортування за ID забезпечує однакову послідовність оновлення видань.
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

// Видаляє тільки скасоване замовлення. Його позиції видаляються каскадно на рівні БД.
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

// Пошук книг за частиною назви, імені автора або жанру без урахування регістру.
// limit обмежує кількість результатів, offset пропускає попередні записи.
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