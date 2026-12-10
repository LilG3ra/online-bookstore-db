# Схема бази даних

## ER-діаграма

```mermaid
erDiagram
    AUTHOR ||--o{ BOOK : writes
    GENRE ||--o{ BOOK : classifies
    BOOK ||--o{ EDITION : has
    PUBLISHER ||--o{ EDITION : publishes
    USER |o--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    EDITION ||--o{ ORDER_ITEM : references

    AUTHOR {
        int id PK
        string name
    }

    GENRE {
        int id PK
        string name UK
    }

    PUBLISHER {
        int id PK
        string name UK
    }

    BOOK {
        int id PK
        string title
        string description
        int authorId FK
        int genreId FK
    }

    EDITION {
        int id PK
        int bookId FK
        int publisherId FK
        string isbn UK
        int year
        decimal price
        int stock
    }

    USER {
        int id PK
        string name
        string email UK
        string phone
        datetime createdAt
    }

    ORDER {
        int id PK
        int userId FK
        string customerName
        string customerPhone
        string customerEmail
        enum status
        datetime createdAt
    }

    ORDER_ITEM {
        int id PK
        int orderId FK
        int editionId FK
        int quantity
        decimal priceSnapshot
        decimal itemTotal
    }
```

## Опис бази даних

Для онлайн-магазину друкованих книг створено 8 таблиць.

| Таблиця | Призначення |
|---|---|
| AUTHOR | Автори книг |
| GENRE | Жанри книг |
| BOOK | Основна інформація про книги |
| PUBLISHER | Видавництва |
| EDITION | Видання книг, ціни та залишки |
| USER | Зареєстровані користувачі |
| ORDER | Замовлення покупців |
| ORDER_ITEM | Позиції замовлень |

## Зв'язки між таблицями

- Один автор може мати декілька книг.
- До одного жанру може належати декілька книг.
- Одна книга може мати декілька видань.
- Одне видавництво може випускати декілька видань.
- Користувач може оформити декілька замовлень.
- Замовлення може містити декілька позицій.
- Одне видання може входити до різних замовлень.

Реєстрація покупця не є обов'язковою, тому поле `userId` у таблиці ORDER може мати значення NULL. Наявність хоча б однієї позиції в замовленні перевіряється на рівні бізнес-логіки.

## Ключі та обмеження

У кожній таблиці первинним ключем є `id`. Зв'язки між таблицями реалізовано через зовнішні ключі.

Обмеження UNIQUE встановлено для:

- назви жанру;
- назви видавництва;
- ISBN видання;
- електронної пошти користувача;
- комбінації orderId та editionId.

Для перевірки допустимих значень додано CHECK-обмеження.

| Поле | Обмеження |
|---|---|
| price | price >= 0 |
| stock | stock >= 0 |
| quantity | quantity > 0 |
| priceSnapshot | priceSnapshot >= 0 |
| itemTotal | itemTotal = quantity * priceSnapshot |

## Індекси

| Таблиця | Поля |
|---|---|
| BOOK | title, authorId, genreId |
| EDITION | bookId, publisherId |
| ORDER | userId, (status, createdAt) |
| ORDER_ITEM | editionId |

Індекси додано для прискорення пошуку книг, отримання пов'язаних записів і фільтрації замовлень.

## Статуси замовлень

- PENDING — очікує опрацювання.
- PROCESSING — опрацьовується.
- COMPLETED — виконано.
- CANCELLED — скасовано.

## Нормалізація

При проєктуванні використано принципи третьої нормальної форми (3НФ). Авторів, жанри та видавництва винесено в окремі таблиці, щоб не дублювати інформацію про них. Книги та їхні видання також розділено, оскільки одна книга може мати різні видання, ціни та залишки. Ціна на момент оформлення замовлення зберігається в полі priceSnapshot. Розрахункове поле itemTotal залишено в базі як контрольовану денормалізацію. Його правильність перевіряється CHECK-обмеженням.

## Особливості реалізації

- При оформленні замовлення перевіряється наявність необхідної кількості примірників. Створення замовлення, його позицій та зменшення залишків виконуються в межах однієї транзакції. 

- При виникненні помилки всі зміни поточної транзакції відкочуються. 

- При скасуванні замовлення примірники повертаються на склад. Видаляти можна лише скасовані замовлення 

- При видаленні замовлення його позиції видаляються автоматично завдяки каскадному видаленню. 

- При видаленні користувача його замовлення залишаються в базі даних, а поле userId набуває значення NULL.

## Реалізація схеми

Моделі таблиць описано у файлі schema.prisma:

[https://github.com/LilG3ra/online-bookstore-db/blob/main/prisma/schema.prisma](https://github.com/LilG3ra/online-bookstore-db/blob/main/prisma/schema.prisma)

SQL-міграції знаходяться в каталозі prisma/migrations:

[https://github.com/LilG3ra/online-bookstore-db/tree/main/prisma/migrations](https://github.com/LilG3ra/online-bookstore-db/tree/main/prisma/migrations)