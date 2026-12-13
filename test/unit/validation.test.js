// Модульні тести перевіряють валідацію бізнес-логіки без виконання запитів до БД.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  placeOrder,
  changeOrderStatus,
  removeOrder
} from '../../src/services/order.service.js';

import {
  findBooks
} from '../../src/services/catalog.service.js';

import {
  getGenreSalesReport
} from '../../src/services/analytics.service.js';

// Базовий коректний об’єкт замовлення для створення помилкових варіантів.
const validOrder = {
  customerName: 'Тестовий покупець',
  customerPhone: '+380501234567',
  items: [{ editionId: 1, quantity: 2 }]
};

// Кожен тестовий випадок містить назву, дію з некоректними даними та очікувану помилку.
const cases = [
  [
    'Відсутні дані замовлення',
    () => placeOrder(null),
    /Некоректні дані замовлення/
  ],
  [
    'Відсутні контакти',
    () => placeOrder({ ...validOrder, customerName: '' }),
    /Необхідно вказати контактні дані/
  ],
  [
    'Порожнє замовлення',
    () => placeOrder({ ...validOrder, items: [] }),
    /Замовлення не може бути порожнім/
  ],
  [
    'Некоректний ID користувача',
    () => placeOrder({ ...validOrder, userId: -1 }),
    /Некоректний ідентифікатор користувача/
  ],
  [
    'Некоректний ID видання',
    () => placeOrder({
      ...validOrder,
      items: [{ editionId: -1, quantity: 2 }]
    }),
    /Некоректний ідентифікатор видання/
  ],
  [
    'Нульова кількість книг',
    () => placeOrder({
      ...validOrder,
      items: [{ editionId: 1, quantity: 0 }]
    }),
    /Некоректна кількість книг/
  ],
  [
    'Дробова кількість книг',
    () => placeOrder({
      ...validOrder,
      items: [{ editionId: 1, quantity: 1.5 }]
    }),
    /Некоректна кількість книг/
  ],
  [
    'Дублювання видання',
    () => placeOrder({
      ...validOrder,
      items: [
        { editionId: 1, quantity: 2 },
        { editionId: 1, quantity: 3 }
      ]
    }),
    /Видання дублюється/
  ],
  [
    'Некоректний статус',
    () => changeOrderStatus(1, 'UNKNOWN'),
    /Некоректний статус замовлення/
  ],
  [
    'Некоректний ID при оновленні',
    () => changeOrderStatus(-1, 'PROCESSING'),
    /Некоректний ID замовлення/
  ],
  [
    'Некоректний ID при видаленні',
    () => removeOrder(-1),
    /Некоректний ID замовлення/
  ],
  [
    'Порожній пошуковий запит',
    () => findBooks(''),
    /Пошуковий запит не може бути порожнім/
  ],
  [
    'Некоректний limit',
    () => findBooks('Маленький принц', 0),
    /Некоректний limit/
  ],
  [
    'Некоректний offset',
    () => findBooks('Маленький принц', 20, -1),
    /Некоректний offset/
  ],
  [
    'Від’ємна мінімальна виручка',
    () => getGenreSalesReport(-100),
    /Некоректна мінімальна виручка/
  ],
  [
    'Некоректне значення виручки',
    () => getGenreSalesReport(NaN),
    /Некоректна мінімальна виручка/
  ]
];

// Для кожного випадку створюємо окремий тест і перевіряємо текст помилки.
for (const [name, action, expectedError] of cases) {
  test(name, async () => {
    await assert.rejects(action, expectedError);
  });
}