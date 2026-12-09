import { searchBooks } from '../repositories/catalog.repository.js';

export async function findBooks(query, limit = 20, offset = 0) {
  if (typeof query !== 'string' || !query.trim()) {
    throw new Error('Пошуковий запит не може бути порожнім');
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new Error('Некоректний limit');
  }

  if (!Number.isInteger(offset) || offset < 0) {
    throw new Error('Некоректний offset');
  }

  return searchBooks(query.trim(), limit, offset);
}