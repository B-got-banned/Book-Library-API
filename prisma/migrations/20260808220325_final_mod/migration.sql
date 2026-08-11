/*
  Warnings:

  - You are about to drop the column `authorId` on the `books` table. All the data in the column will be lost.
  - You are about to drop the column `categoryId` on the `books` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `books` table. All the data in the column will be lost.
  - You are about to drop the column `pages` on the `books` table. All the data in the column will be lost.
  - You are about to drop the column `publishedYear` on the `books` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `books` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `books` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "books" DROP CONSTRAINT "books_authorId_fkey";

-- DropForeignKey
ALTER TABLE "books" DROP CONSTRAINT "books_categoryId_fkey";

-- DropIndex
DROP INDEX "books_isbn_key";

-- AlterTable
ALTER TABLE "books" DROP COLUMN "authorId",
DROP COLUMN "categoryId",
DROP COLUMN "createdAt",
DROP COLUMN "pages",
DROP COLUMN "publishedYear",
DROP COLUMN "title",
DROP COLUMN "updatedAt",
ADD COLUMN     "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "book_details" (
    "isbn" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "publishedYear" INTEGER NOT NULL,
    "pages" INTEGER NOT NULL,
    "authorId" INTEGER NOT NULL,
    "categoryId" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "book_details_pkey" PRIMARY KEY ("isbn")
);

-- AddForeignKey
ALTER TABLE "book_details" ADD CONSTRAINT "book_details_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "authors"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "book_details" ADD CONSTRAINT "book_details_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET DEFAULT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "books" ADD CONSTRAINT "books_isbn_fkey" FOREIGN KEY ("isbn") REFERENCES "book_details"("isbn") ON DELETE RESTRICT ON UPDATE CASCADE;
