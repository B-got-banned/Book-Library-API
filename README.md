# Library Management API (Re:Book Management API)

A RESTful Library Management API built with **Node.js, TypeScript, Express.js, PostgreSQL, and Prisma ORM**.

This project was built to explore database management using Prisma after working with raw SQL. The API provides a backend system for managing library authors, books, physical book copies, categories, readers, and borrowing records.

It models the difference between a **book** and a **physical copy of that book**. A book represents the bibliographic information, while each physical copy is tracked independently and can be borrowed or returned.

---

## ✨ Features

* Author management
* Book management
* Physical book copy management
* Category management
* Reader management
* Book borrowing and returning
* Automatic borrowing due dates
* Book availability tracking
* Search and filtering
* Sorting and pagination
* Relationship-based queries
* Library statistics
* Overdue book tracking
* Database seeding
* Centralized error handling
* Request logging
* PostgreSQL database integration
* Prisma ORM
* TypeScript-based backend

---

## 🛠️ Tech Stack

* **Node.js**
* **TypeScript**
* **Express.js**
* **PostgreSQL**
* **Prisma ORM**
* **Prisma PostgreSQL Adapter**
* **dotenv**

---

## 📂 Project Structure

```text
Library-Management-API/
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

## 🏗️ How the Library Model Works

The API separates **books** from their **physical copies**.

For example:

```text
Book
└── Pride & Prejudice
    ├── Copy #1
    ├── Copy #2
    └── Copy #3
```

The `Book` stores information such as:

* Title
* ISBN
* Published year
* Number of pages
* Author
* Category

Each `BookInstance` represents an individual physical copy.

A copy has its own:

* ID
* Availability status
* Borrowing history
* Date it was added

This means that if a library owns three copies of *Pride & Prejudice*, one copy can be borrowed while the other two remain available.

### 📌 Important distinction

**Book availability is determined by its copies.**

A book is not made globally unavailable simply because one of its copies is borrowed.

---


## 📂 Main Entities

### Author

Stores information about book authors.

Relationships:

```text
Author 1 ──────── N Book
```

### Category

Stores book categories.

Relationships:

```text
Category 1 ──────── N Book
```

### Book

Represents the bibliographic details of a book.

Each book belongs to one author and one category.

Relationships:

```text
Book 1 ──────── N BookInstance
```

### BookInstance

Represents an individual physical copy of a book.

A copy has an `available` field which determines whether it can currently be borrowed.

Relationships:

```text
BookInstance 1 ──────── N BorrowRecord
```

### Reader

Represents a registered library reader.

Relationships:

```text
Reader 1 ──────── N BorrowRecord
```

### BorrowRecord

Stores the history of borrowing activity.

A borrowing record connects:

```text
Reader 1 ──────── N BorrowRecord ──────── 1 BookInstance
```

Borrow records contain:

* Reader
* Book copy
* Borrowed date
* Due date
* Return status

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/B-got-banned/Library-Management-API.git

cd Library-Management-API
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory.

```env
DATABASE_URL="postgresql://username:password@localhost:5432/book_library?schema=public"

PORT=3000
```

## 🛠 Database Setup

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Run database migrations

```bash
npx prisma migrate dev
```

### 6. Seed the database

```bash
npm run db:seed
```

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

The API will then be available at your configured local server URL.

---

## 📚 API Documentation

Complete endpoint documentation is available through the project's **[Postman documentation](https://documenter.getpostman.com/view/50145243/2sBY4WocMe)**.

The Postman documentation contains:

* Request descriptions
* Request bodies
* Path parameters
* Query parameters
* Example requests
* Expected responses
* Edge cases
* Error scenarios

---

# 🔗 API Endpoints

## 👤 Authors

| Method   | Endpoint             | Description                |
| -------- | -------------------- | -------------------------- |
| `POST`   | `/authors`           | Create an author           |
| `GET`    | `/authors`           | Get all authors            |
| `GET`    | `/authors/:id`       | Get an author by ID        |
| `GET`    | `/authors/:id/books` | Get all books by an author |
| `PATCH`  | `/authors/:id`       | Update an author           |
| `DELETE` | `/authors/:id`       | Delete an author           |

### Author statistics

| Method | Endpoint               | Description                                         |
| ------ | ---------------------- | --------------------------------------------------- |
| `GET`  | `/stats/authors/books` | Get the number of books associated with each author |

---

## 📖 Books

| Method   | Endpoint             | Description                                                    |
| -------- | -------------------- | -------------------------------------------------------------- |
| `POST`   | `/books`             | Create a book and automatically create its first physical copy |
| `GET`    | `/books`             | Get books with filtering, searching, sorting, and pagination   |
| `GET`    | `/books/recent`      | Get recently added books                                       |
| `GET`    | `/books/oldest`      | Get books ordered by publication year                          |
| `GET`    | `/books/:id`         | Get a physical book copy and its book information              |
| `GET`    | `/books/:id/readers` | Get readers associated with a specific book copy               |
| `PATCH`  | `/books/:isbn`       | Update a book                                                  |
| `DELETE` | `/books/:isbn`       | Delete a book                                                  |

### Book statistics

| Method | Endpoint                     | Description                                  |
| ------ | ---------------------------- | -------------------------------------------- |
| `GET`  | `/stats/books/count`         | Get total books and physical copies          |
| `GET`  | `/stats/books/available`     | Get currently available physical copies      |
| `GET`  | `/stats/books/unavailable`   | Get currently borrowed physical copies       |
| `GET`  | `/stats/books/average-pages` | Get the average number of pages across books |
| `GET`  | `/stats/books/readers`       | Get readers associated with books            |

---

## 📦 Book Copies

Book copies are individual physical instances of a book.

| Method   | Endpoint    | Description                                   |
| -------- | ----------- | --------------------------------------------- |
| `POST`   | `/book`     | Add another physical copy of an existing book |
| `DELETE` | `/book/:id` | Delete a physical book copy                   |

When a book is created through `POST /books`, the API automatically creates its first copy.

Additional copies can then be added using `POST /book`.

---

## 🏷️ Categories

| Method   | Endpoint                | Description                       |
| -------- | ----------------------- | --------------------------------- |
| `POST`   | `/categories`           | Create a category                 |
| `GET`    | `/categories`           | Get all categories                |
| `GET`    | `/categories/:id`       | Get a category by ID              |
| `GET`    | `/categories/:id/books` | Get books belonging to a category |
| `PATCH`  | `/categories/:id`       | Update a category                 |
| `DELETE` | `/categories/:id`       | Delete a category                 |

### Category statistics

| Method | Endpoint                  | Description                              |
| ------ | ------------------------- | ---------------------------------------- |
| `GET`  | `/stats/categories` | Get the number of books in each category |

---

## 👥 Readers

| Method   | Endpoint             | Description                        |
| -------- | -------------------- | ---------------------------------- |
| `POST`   | `/readers`           | Register a reader                  |
| `GET`    | `/readers`           | Get all readers                    |
| `GET`    | `/readers/:id`       | Get a reader by ID                 |
| `GET`    | `/readers/:id/books` | Get books associated with a reader |
| `PATCH`  | `/readers/:id`       | Update a reader                    |
| `DELETE` | `/readers/:id`       | Delete a reader                    |

---

## 🔄 Borrowing

| Method  | Endpoint                 | Description                    |
| ------- | ------------------------ | ------------------------------ |
| `POST`  | `/borrow`                | Borrow an available book copy  |
| `PATCH` | `/borrow/:id`            | Return a borrowed book copy    |
| `GET`   | `/borrow`                | Get borrowing records          |
| `GET`   | `/borrow?returned=true`  | Get returned borrowing records |
| `GET`   | `/borrow?returned=false` | Get active borrowing records   |
| `GET`   | `/borrow/overdue`        | Get currently overdue books    |

A book copy becomes unavailable when borrowed and becomes available again when returned.

---

## 🔍 Book Filtering, Search & Pagination

The `GET /books` endpoint supports multiple query parameters.

### Supported filters

```text
author
available
category
search
sort
year
minPages
limit
page
```

Example:

```http
GET /books?author=Jane&available=true
```

Multiple categories can be supplied using commas:

```http
GET /books?category=Romance,Adventure
```

Search by title:

```http
GET /books?search=pride
```

Filter by publication year:

```http
GET /books?year=1813
```

Filter by minimum page count:

```http
GET /books?minPages=300
```

Sort ascending:

```http
GET /books?sort=title
```

Sort descending:

```http
GET /books?sort=-title
```

Pagination:

```http
GET /books?page=2&limit=5
```

---

## 📅 Borrowing Due Dates

Borrowing records use a database-generated due date.

The due date is automatically calculated as **7 days after the borrowing date**.

The client does not need to provide a due date when creating a borrowing record.

---

## 🧪 Testing

The API can be tested using **[Postman](https://documenter.getpostman.com/view/50145243/2sBY4WocMe)**.

The Postman documentation is organized according to the major resources of the API:

```text
Library Management API
|
├── General
│   └── Welcome
|
├── Authors
│   ├── Create Author
│   ├── Get Authors
│   ├── Get Author By ID
│   ├── Get Author Books
│   ├── Update Author
│   ├── Delete Author
│   ├── Get Author Book Count
│   └── Edge Cases
│
├── Books
│   ├── Create Book
│   ├── Get Books
│   ├── Get Book Copy
│   ├── Get Copy Readers
│   ├── Recent Books
│   ├── Oldest Books
│   ├── Update Book
│   ├── Delete Book
│   └── Edge Cases
|
├── Book Copies
│   ├── Add Book Copy
│   ├── Delete Book Copy
│   └── Edge Cases
│
├── Book Statistics
│   ├── Get Total Book Count
│   ├── Get Available Books
│   ├── Get Unavailable Books
│   ├── Get Average Pages
│   └── Get All Book Readers
|
├── Categories
│   ├── Create Category
│   ├── Get Categories
│   ├── Get Category By ID
│   ├── Get Category Books
│   ├── Update Category
│   ├── Delete Category
│   ├── Get Category Book Count
│   └── Edge Cases
│
├── Readers
│   ├── Create Reader
│   ├── Get Readers
│   ├── Get Reader By ID
│   ├── Get Reader Books
│   ├── Update Reader
│   ├── Delete Reader
│   └── Edge Cases
│
└── Borrowing
    ├── Borrow Book Copy
    ├── Return Book Copy
    ├── Get Borrow Records
    ├── Get Overdue Books
    └── Edge Cases
```

---

## 🧠 Future Improvements

Possible future versions of the API may include:

* JWT authentication and authorization
* Role-based access control
* Improved request validation
* More advanced search and filtering
* Borrowing limits per reader
* Fine calculation for overdue books
* Reservation/waitlist functionality
* Improved transaction handling for borrowing and returning
* More detailed statistical reports
* Automated tests
