import dotenv from 'dotenv'
import express from 'express'
import type {NextFunction, Request, Response} from 'express'
import logger from './middleware/reqLogger.js'
import errorHandler from './middleware/errorHandler.js'
import { authorRouter } from './routes/authorRoutes.js'
import { bookRouter } from './routes/bookRoutes.js'
import { borrowRouter } from './routes/borrowRoutes.js'
import { categoryRouter } from './routes/categoryRoutes.js'
import { readerRouter } from './routes/readerRoutes.js'

dotenv.config()

export const app = express()
app.disable('x-powered-by')
app.use(express.json())

app.use(logger)

app.get('/', (req: Request, res: Response, next: NextFunction) => res.status(200).json({info: "Welcome to my Library Management API :D"}))
app.use(authorRouter)
app.use(bookRouter)
app.use(borrowRouter)
app.use(categoryRouter)
app.use(readerRouter)

app.use(errorHandler)