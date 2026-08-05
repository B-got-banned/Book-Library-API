/*
  Warnings:

  - You are about to drop the column `retured` on the `borrows` table. All the data in the column will be lost.
  - You are about to drop the `_BookToBorrowRecord` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_BookToBorrowRecord" DROP CONSTRAINT "_BookToBorrowRecord_A_fkey";

-- DropForeignKey
ALTER TABLE "_BookToBorrowRecord" DROP CONSTRAINT "_BookToBorrowRecord_B_fkey";

-- AlterTable
ALTER TABLE "borrows" DROP COLUMN "retured",
ADD COLUMN     "returned" BOOLEAN NOT NULL DEFAULT false;

-- DropTable
DROP TABLE "_BookToBorrowRecord";

-- AddForeignKey
ALTER TABLE "borrows" ADD CONSTRAINT "borrows_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "books"("id") ON DELETE CASCADE ON UPDATE CASCADE;
