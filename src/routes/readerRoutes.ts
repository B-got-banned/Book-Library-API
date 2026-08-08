import { Router } from "express"
import { createReader, deleteReader, getReaderBooks, getReaderById, getReaders, updateReader } from "../controllers/readerController.js"


export const readerRouter = Router()

readerRouter.get('/readers', getReaders)
readerRouter.post('/readers', createReader)
readerRouter.get('/readers/:id', getReaderById)
readerRouter.patch('/readers/:id', updateReader)
readerRouter.delete('/readers/:id', deleteReader)
readerRouter.get('/readers/:id/books', getReaderBooks)