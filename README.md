# 📚 Book Library API

A RESTful Book Library API built with **Node.js**, **Express**, **TypeScript**, **PostgreSQL**, and **Prisma ORM**.

This project was built to explore database management using Prisma after working with raw SQL. It demonstrates CRUD operations, relational database design, filtering, pagination, sorting, aggregation, and borrow management in a simple library system.

---

## ✨ Features

* CRUD operations for:

  * Authors
  * Books
  * Categories
  * Readers
* Borrow and return books
* Track book availability
* Filtering, searching and sorting
* Pagination
* Aggregate statistics
* Database seeding
* Centralized error handling
* Request logging
* Prisma ORM with PostgreSQL
* TypeScript throughout the project

---

## 🛠 Tech Stack

* Node.js
* Express.js
* TypeScript
* PostgreSQL
* Prisma ORM
* Prisma PostgreSQL Adapter
* dotenv

---

## 📂 Project Structure

```text
Book-Library-API/
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.ts
│
├── src/
│   ├── config/
│   │   └── prisma.ts
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   └── app.ts
│
├── .env.example
├── index.ts
├── prisma.config.ts
├── package.json
└── tsconfig.json
```

---

## 🗄 Database Design

### Relationships

* One **Author** can write many **Books**.
* One **Category** can contain many **Books**.
* One **Reader** can have many **Borrow Records**.
* One **Book** can have many **Borrow Records**.

The borrow records act as a junction between readers and books, allowing books to be borrowed multiple times over their lifetime while maintaining a history of each transaction.

---

## 🚀 Getting Started

### Clone the repository

```bash
git clone https://github.com/B-got-banned/Book-Library-API.git

cd Book-Library-Api
```

### Install dependencies

```bash
npm install
```

---

## ⚙ Environment Variables

Create a `.env` file in the root directory.

```env
DATABASE_URL="postgresql://username:password@localhost:5432/book_library?schema=public"

PORT=3000
```

---

## 🛠 Database Setup

Generate the Prisma Client

```bash
npx prisma generate
```

Run migrations

```bash
npx prisma migrate dev
```

Seed the database

```bash
npm run db:seed
```

---

## ▶ Running the Project

Development

```bash
npm run dev
```

Production

```bash
npm run build

npm start
```

---

# 📖 API Endpoints

## Authors

| Method | Endpoint             | Description                    |
| ------ | -------------------- | ------------------------------ |
| POST   | `/authors`           | Create an author               |
| GET    | `/authors`           | Get all authors                |
| GET    | `/authors/:id`       | Get an author by ID            |
| PATCH  | `/authors/:id`       | Update an author               |
| DELETE | `/authors/:id`       | Delete an author               |
| GET    | `/authors/:id/books` | Get books written by an author |

---

## Categories

| Method | Endpoint                | Description             |
| ------ | ----------------------- | ----------------------- |
| POST   | `/categories`           | Create a category       |
| GET    | `/categories`           | Get all categories      |
| GET    | `/categories/:id`       | Get category by ID      |
| PATCH  | `/categories/:id`       | Update category         |
| DELETE | `/categories/:id`       | Delete category         |
| GET    | `/categories/:id/books` | Get books in a category |

---

## Books

| Method | Endpoint             | Description                 |
| ------ | -------------------- | --------------------------- |
| POST   | `/books`             | Create a book               |
| GET    | `/books`             | Get all books               |
| GET    | `/books/:id`         | Get a book by ID            |
| PATCH  | `/books/:id`         | Update a book               |
| DELETE | `/books/:id`         | Delete a book               |
| GET    | `/books/recent`      | Recently added books        |
| GET    | `/books/oldest`      | Oldest published books      |
| GET    | `/books/:id/readers` | Readers who borrowed a book |

---

## Readers

| Method | Endpoint             | Description                |
| ------ | -------------------- | -------------------------- |
| POST   | `/readers`           | Register a reader          |
| GET    | `/readers`           | Get all readers            |
| GET    | `/readers/:id`       | Get reader by ID           |
| PATCH  | `/readers/:id`       | Update reader              |
| DELETE | `/readers/:id`       | Delete reader              |
| GET    | `/readers/:id/books` | Books borrowed by a reader |

---

## Borrow Records

| Method | Endpoint             | Description            |
| ------ | -------------------- | ---------------------- |
| POST   | `/borrow`            | Borrow a book          |
| PATCH  | `/borrow/:id/return` | Return a borrowed book |
| GET    | `/borrow`            | Get borrow records     |
| GET    | `/borrow/overdue`    | Get overdue books      |

---

# 📊 Statistics Endpoints

| Endpoint                     | Description                  |
| ---------------------------- | ---------------------------- |
| `/stats/books/count`         | Total number of books        |
| `/stats/books/available`     | Available books              |
| `/stats/books/unavailable`   | Borrowed books               |
| `/stats/books/average-pages` | Average number of pages      |
| `/stats/books/readers`       | Readers grouped by book      |
| `/stats/authors`             | Number of books per author   |
| `/stats/categories`          | Number of books per category |

---

# 🔍 Query Parameters

## `/books`

Supports filtering, searching, sorting and pagination.

### Filter by author

```http
GET /books?author=Jane Austen
```

### Filter by category

```http
GET /books?category=Romance
```

Multiple categories

```http
GET /books?category=Romance,Adventure
```

### Filter by availability

```http
GET /books?available=true
```

### Search by title

```http
GET /books?search=pride
```

### Filter by publication year

```http
GET /books?year=1813
```

### Minimum pages

```http
GET /books?minPages=300
```

### Sorting

Ascending

```http
GET /books?sort=title
```

Descending

```http
GET /books?sort=-publishedYear
```

### Pagination

```http
GET /books?page=2&limit=5
```

---

## 🌱 Seed Data

The project includes sample data consisting of:

* Authors
* Categories
* Books
* Readers

Run

```bash
npm run db:seed
```

to populate the database.

---

## 📌 Error Handling

The API provides centralized error handling for:

* Invalid requests
* Missing resources
* Duplicate values
* Prisma client errors
* Internal server errors

---

## See Documentation

**Postman Collection:** [Book Library API](I'll add it later)

---

## 🔮 Future Improvements

* JWT Authentication
* Role-based authorization
* Request validation using Zod
* API documentation with Swagger/OpenAPI
* Unit and integration tests
* Docker support
* Book reservation system
* Fine calculation for overdue books
