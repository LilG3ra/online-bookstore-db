// Запускає модульні та інтеграційні тести з окремою тестовою базою даних.
import 'dotenv/config';
import { spawnSync } from 'node:child_process';

// Замінюємо назву основної БД на bookstore_test, щоб не змінювати робочі дані.
const url = new URL(process.env.DATABASE_URL);
url.pathname = '/bookstore_test';

// Запускаємо тести послідовно, щоб уникнути конфліктів при роботі з тестовою БД.
const args = ['--test', '--test-concurrency=1'];

// За прапорцем --coverage вимірюємо покриття рядків коду в src; мінімальний поріг — 70%.
if (process.argv.includes('--coverage')) {
  args.push(
    '--experimental-test-coverage',
    '--test-coverage-include=src/**/*.js',
    '--test-coverage-lines=70'
  );
}

args.push(
  'test/unit/validation.test.js',
  'test/integration/bookstore.test.js',
  'test/integration/order-errors.test.js'
);

// Запускаємо окремий процес Node.js і передаємо йому адресу тестової БД.
const result = spawnSync(process.execPath, args, {
  stdio: 'inherit',
  env: {
    ...process.env,
    DATABASE_URL: url.href
  }
});

// Повертаємо код завершення тестів; за відсутності коду повідомляємо про помилку.
process.exit(result.status ?? 1);