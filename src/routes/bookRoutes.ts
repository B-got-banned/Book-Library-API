import { Router } from "express"
import { createBook, createBookCopy, deleteBook, deleteBookCopy, getAllBookReaders, getAvailableBooks, getAveragePages, getBookById, getBookReaders, getBooks, getOldestBooks, getRecentlyAddedBooks, getTotalBookCount, getUnavailableBooks, updateBook } from "../controllers/bookController.js"


export const bookRouter = Router()

bookRouter.get('/books', getBooks)
bookRouter.post('/books', createBook)
bookRouter.get('/books/recent', getRecentlyAddedBooks)
bookRouter.get('/books/oldest', getOldestBooks)
bookRouter.get('/books/:id', getBookById)
bookRouter.patch('/books/:isbn', updateBook)
bookRouter.delete('/books/:isbn', deleteBook)
bookRouter.get('/books/:id/readers', getBookReaders)

//Stat Routes
bookRouter.get('/stats/books/count', getTotalBookCount)
bookRouter.get('/stats/books/available', getAvailableBooks)
bookRouter.get('/stats/books/unavailable', getUnavailableBooks)
bookRouter.get('/stats/books/average-pages', getAveragePages)
bookRouter.get('/stats/books/readers', getAllBookReaders)

//Book Instance/Copy
bookRouter.post('/book', createBookCopy)
bookRouter.delete('/book/:id', deleteBookCopy)