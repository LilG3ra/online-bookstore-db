// Завантажуємо параметри підключення до бази даних із файлу .env.
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

// Створюємо спільний екземпляр Prisma Client для всіх репозиторіїв.
const prisma = new PrismaClient();

export default prisma;