import { Router } from "express"
import { createCategory, deleteCategory, getCategory, getCategoryBookCount, getCategoryBooks, getCategoryById, updateCategory } from "../controllers/categoryController.js"


export const categoryRouter = Router()

categoryRouter.get('/categories', getCategory)
categoryRouter.post('/categories', createCategory)
categoryRouter.get('/categories/:id', getCategoryById)
categoryRouter.patch('/categories/:id', updateCategory)
categoryRouter.delete('/categories/:id', deleteCategory)
categoryRouter.get('/categories/:id/books', getCategoryBooks)
categoryRouter.get('/stats/categories', getCategoryBookCount)