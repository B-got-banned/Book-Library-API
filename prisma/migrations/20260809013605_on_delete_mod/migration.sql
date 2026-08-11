-- DropForeignKey
ALTER TABLE "books" DROP CONSTRAINT "books_isbn_fkey";

-- AddForeignKey
ALTER TABLE "books" ADD CONSTRAINT "books_isbn_fkey" FOREIGN KEY ("isbn") REFERENCES "book_details"("isbn") ON DELETE CASCADE ON UPDATE CASCADE;
