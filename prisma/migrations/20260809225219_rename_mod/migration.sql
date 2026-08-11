/*
  Warnings:

  - The primary key for the `books` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `addedAt` on the `books` table. All the data in the column will be lost.
  - You are about to drop the column `available` on the `books` table. All the data in the column will be lost.
  - You are about to drop the column `id` on the `books` table. All the data in the column will be lost.
  - You are about to drop the `book_details` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `authorId` to the `books` table without a default value. This is not possible if the table is not empty.
  - Added the required column `pages` to the `books` table without a default value. This is not possible if the table is not empty.
  - Added the required column `publishedYear` to the `books` table without a default value. This is not possible if the table is not empty.
  - Added the required column `title` to the `books` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "book_details" DROP CONSTRAINT "book_details_authorId_fkey";

-- DropForeignKey
ALTER TABLE "book_details" DROP CONSTRAINT "book_details_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "books" DROP CONSTRAINT "books_isbn_fkey";

-- DropForeignKey
ALTER TABLE "borrows" DROP CONSTRAINT "borrows_bookId_fkey";

-- AlterTable
ALTER TABLE "books" DROP CONSTRAINT "books_pkey",
DROP COLUMN "addedAt",
DROP COLUMN "available",
DROP COLUMN "id",
ADD COLUMN     "authorId" INTEGER NOT NULL,
ADD COLUMN     "categoryId" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "pages" INTEGER NOT NULL,
ADD COLUMN     "publishedYear" INTEGER NOT NULL,
ADD COLUMN     "title" TEXT NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3),
ADD CONSTRAINT "books_pkey" PRIMARY KEY ("isbn");

-- DropTable
DROP TABLE "book_details";

-- CreateTable
CREATE TABLE "copies" (
    "id" SERIAL NOT NULL,
    "isbn" TEXT NOT NULL,
    "available" BOOLEAN NOT NULL DEFAULT true,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "copies_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "books" ADD CONSTRAINT "books_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "authors"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "books" ADD CONSTRAINT "books_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET DEFAULT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "copies" ADD CONSTRAINT "copies_isbn_fkey" FOREIGN KEY ("isbn") REFERENCES "books"("isbn") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "borrows" ADD CONSTRAINT "borrows_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "copies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
