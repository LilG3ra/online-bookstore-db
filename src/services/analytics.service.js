import {
  getSalesByGenre
} from '../repositories/analytics.repository.js';

export async function getGenreSalesReport(minRevenue = 0) {
  if (
    !Number.isFinite(minRevenue) ||
    minRevenue < 0
  ) {
    throw new Error('Некоректна мінімальна виручка');
  }

  return getSalesByGenre(minRevenue);
}