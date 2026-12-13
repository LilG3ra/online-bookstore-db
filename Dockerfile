# Базовий образ Node.js 22 на Debian із мінімальним набором компонентів.
FROM node:22-bookworm-slim

# Робоча папка застосунку всередині контейнера.
WORKDIR /app

# Встановлюємо OpenSSL, необхідний для роботи Prisma.
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

# Копіюємо файли залежностей окремо, щоб Docker міг кешувати шар встановлення.
COPY package*.json ./
COPY prisma ./prisma

# Встановлюємо зафіксовані версії залежностей із package-lock.json.
RUN npm ci

# Копіюємо решту файлів проєкту в контейнер.
COPY . .

# Генеруємо Prisma Client відповідно до schema.prisma.
RUN npx prisma generate

# При запуску застосовуємо міграції, наповнюємо БД та демонструємо пошук книги.
CMD ["sh", "-c", "npx prisma migrate deploy && node prisma/seed.cjs && node scripts/demo-search.js 'Маленький принц'"]