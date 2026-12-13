import {
  getSalesByGenre
} from '../repositories/analytics.repository.js';

// Перевіряє мінімальну виручку для звіту: лише скінченне невід’ємне число.
export async function getGenreSalesReport(minRevenue = 0) {
  if (
    !Number.isFinite(minRevenue) ||
    minRevenue < 0
  ) {
    throw new Error('Некоректна мінімальна виручка');
  }

  // Передає перевірений поріг у репозиторій, де виконується SQL-запит.
  return getSalesByGenre(minRevenue);
}