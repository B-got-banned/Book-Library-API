import { Router } from "express"
import { createAuthor, deleteAuthor, getAuthorBookCount, getAuthorBooks, getAuthorById, getAuthors, updateAuthor } from "../controllers/authorController.js"

export const authorRouter = Router()

authorRouter.get('/authors', getAuthors)
authorRouter.post('/authors', createAuthor)
authorRouter.get('/authors/:id', getAuthorById)
authorRouter.patch('/authors/:id', updateAuthor)
authorRouter.delete('/authors/:id', deleteAuthor)
authorRouter.get('/authors/:id/books', getAuthorBooks)
authorRouter.get('/stats/authors', getAuthorBookCount)
