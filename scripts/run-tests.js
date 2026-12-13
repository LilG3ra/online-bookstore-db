import 'dotenv/config';
import { spawnSync } from 'node:child_process';

const url = new URL(process.env.DATABASE_URL);
url.pathname = '/bookstore_test';

const result = spawnSync(
  process.execPath,
  [
    '--test',
    '--test-concurrency=1',
    'test/unit/validation.test.js',
    'test/integration/bookstore.test.js',
    'test/integration/order-errors.test.js'
  ],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      DATABASE_URL: url.href
    }
  }
);

process.exit(result.status ?? 1);