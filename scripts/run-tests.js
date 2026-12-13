import 'dotenv/config';
import { spawnSync } from 'node:child_process';

const url = new URL(process.env.DATABASE_URL);
url.pathname = '/bookstore_test';

const args = ['--test', '--test-concurrency=1'];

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

const result = spawnSync(process.execPath, args, {
  stdio: 'inherit',
  env: {
    ...process.env,
    DATABASE_URL: url.href
  }
});

process.exit(result.status ?? 1);