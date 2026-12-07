import {
  createOrder,
  updateOrderStatus,
  deleteOrder
} from '../repositories/order.repository.js';

export async function placeOrder(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('Некоректні дані замовлення');
  }

  if (
    typeof data.customerName !== 'string' ||
    !data.customerName.trim() ||
    typeof data.customerPhone !== 'string' ||
    !data.customerPhone.trim()
  ) {
    throw new Error('Необхідно вказати контактні дані');
  }

  if (!Array.isArray(data.items) || data.items.length === 0) {
    throw new Error('Замовлення не може бути порожнім');
  }

  if (
    data.userId != null &&
    (!Number.isInteger(data.userId) || data.userId <= 0)
  ) {
    throw new Error('Некоректний ідентифікатор користувача');
  }

  const editionIds = new Set();

  for (const item of data.items) {
    if (!item ||
        !Number.isInteger(item.editionId) ||
        item.editionId <= 0) {
      throw new Error('Некоректний ідентифікатор видання');
    }

    if (
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0 ||
      item.quantity > 2147483647
    ) {
      throw new Error('Некоректна кількість книг');
    }

    if (editionIds.has(item.editionId)) {
      throw new Error('Видання дублюється в замовленні');
    }

    editionIds.add(item.editionId);
  }

  return createOrder({
    ...data,
    customerName: data.customerName.trim(),
    customerPhone: data.customerPhone.trim(),
    items: [...data.items].sort(
      (a, b) => a.editionId - b.editionId
    )
  });
}

export async function changeOrderStatus(orderId, newStatus) {
  if (!Number.isInteger(orderId) || orderId <= 0) {
    throw new Error('Некоректний ID замовлення');
  }

  const allowedTransitions = {
    PROCESSING: ['PENDING'],
    COMPLETED: ['PROCESSING'],
    CANCELLED: ['PENDING', 'PROCESSING']
  };

  if (!Object.hasOwn(allowedTransitions, newStatus)) {
    throw new Error('Некоректний статус замовлення');
  }

  return updateOrderStatus(
    orderId,
    newStatus,
    allowedTransitions[newStatus]
  );
}

export async function removeOrder(orderId) {
  if (!Number.isInteger(orderId) || orderId <= 0) {
    throw new Error('Некоректний ID замовлення');
  }

  return deleteOrder(orderId);
}