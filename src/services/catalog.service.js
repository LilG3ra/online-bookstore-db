import {
  searchBooks,
  getCatalog as getCatalogFromRepository
} from '../repositories/catalog.repository.js';

// Перевіряє параметри посторінкового виведення: limit — від 1 до 100, offset — від 0.
function validatePagination(limit, offset) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new Error('Некоректний limit');
  }

  if (!Number.isInteger(offset) || offset < 0) {
    throw new Error('Некоректний offset');
  }
}

// Перевіряє параметри та запитує каталог доступних видань.
export async function getCatalog(limit = 20, offset = 0) {
  validatePagination(limit, offset);

  return getCatalogFromRepository(limit, offset);
}

// Не допускає порожній пошуковий запит і прибирає зайві пробіли перед пошуком.
export async function findBooks(query, limit = 20, offset = 0) {
  if (typeof query !== 'string' || !query.trim()) {
    throw new Error('Пошуковий запит не може бути порожнім');
  }

  validatePagination(limit, offset);

  return searchBooks(query.trim(), limit, offset);
}