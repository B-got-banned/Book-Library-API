import { Router } from "express"
import { createBorrowRecord, getBorrowedBooks, getOverdueBooks, returnBook } from "../controllers/borrowController.js"


export const borrowRouter = Router()

borrowRouter.post('/borrow', createBorrowRecord)
borrowRouter.patch('/borrow/:id/return', returnBook)
borrowRouter.get('/borrow', getBorrowedBooks)
borrowRouter.get('/borrow/overdue', getOverdueBooks)