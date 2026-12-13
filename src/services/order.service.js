import {
  createOrder,
  updateOrderStatus,
  deleteOrder
} from '../repositories/order.repository.js';

// Перевіряє дані покупця та позиції замовлення перед зверненням до репозиторію.
export async function placeOrder(data) {
  // Замовлення має бути передане у вигляді об’єкта.
  if (!data || typeof data !== 'object') {
    throw new Error('Некоректні дані замовлення');
  }

  // Ім’я та телефон є обов’язковими контактними даними покупця.
  if (
    typeof data.customerName !== 'string' ||
    !data.customerName.trim() ||
    typeof data.customerPhone !== 'string' ||
    !data.customerPhone.trim()
  ) {
    throw new Error('Необхідно вказати контактні дані');
  }

  // Замовлення повинно містити хоча б одну позицію.
  if (!Array.isArray(data.items) || data.items.length === 0) {
    throw new Error('Замовлення не може бути порожнім');
  }

  // ID користувача необов’язковий, але за наявності має бути додатним цілим числом.
  if (
    data.userId != null &&
    (!Number.isInteger(data.userId) || data.userId <= 0)
  ) {
    throw new Error('Некоректний ідентифікатор користувача');
  }

  // Set зберігає унікальні ID видань, щоб виявляти дублікати в замовленні.
  const editionIds = new Set();

  for (const item of data.items) {
    // Перевіряємо коректність ID кожного видання.
    if (!item ||
        !Number.isInteger(item.editionId) ||
        item.editionId <= 0) {
      throw new Error('Некоректний ідентифікатор видання');
    }

    // Кількість має бути додатним цілим числом у межах типу INTEGER PostgreSQL.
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

  // Очищуємо контакти від зайвих пробілів і сортуємо позиції за ID видань.
  // Однаковий порядок оновлення залишків зменшує ризик взаємного блокування транзакцій.
  return createOrder({
    ...data,
    customerName: data.customerName.trim(),
    customerPhone: data.customerPhone.trim(),
    items: [...data.items].sort(
      (a, b) => a.editionId - b.editionId
    )
  });
}

// Перевіряє ID та правила переходу між статусами замовлення.
export async function changeOrderStatus(orderId, newStatus) {
  if (!Number.isInteger(orderId) || orderId <= 0) {
    throw new Error('Некоректний ID замовлення');
  }

  // Для кожного нового статусу визначаємо допустимі попередні статуси.
  // Завершене або скасоване замовлення повторно не переводиться в інший статус.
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

// Перевіряє ID, після чого передає видалення замовлення репозиторію.
export async function removeOrder(orderId) {
  if (!Number.isInteger(orderId) || orderId <= 0) {
    throw new Error('Некоректний ID замовлення');
  }

  return deleteOrder(orderId);
}