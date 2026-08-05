import type { Request, Response, NextFunction } from "express"
import { Prisma, prisma } from "../config/prisma.js"


export async function createBook(req: Request, res: Response, next: NextFunction){
  try{
    const body: Prisma.BookCreateInput = req.body
    if(!body) return res.status(400).json({Error: "Body must not be empty"})
    if(!body.author || !body.isbn || !body.pages || !body.publishedYear || !body.title) return res.status(400).json({Error: "author, isbn, pages, publishedYear and title are required"})

    const book = await prisma.book.create({data: body})
    return res.status(201).json({info: "Book added successfully", Book: book})
  }
  catch(error){
    next(error)
  }
}

export async function getBooks(req: Request, res: Response, next: NextFunction) {
  try{
    const {author, available, category, search, sort, year, minPages, limit = 5, page = 1} = req.query
    const where: Prisma.BookWhereInput = {}
    const orderBy: Prisma.BookOrderByWithRelationInput = {}
    const skip = (Number(page) - 1) * Number(limit) || 0
    const take = Number(limit) || 5
    if(author && typeof author === 'string'){
      where.author = {is: {name: {contains: author, mode: "insensitive"}}}
    }
    if(available && typeof available === 'string'){
      if(available.toString().toLowerCase() === 'true') where.available = true
      else if(available.toString().toLowerCase() === 'false') where.available = false
    }
    if(category && typeof category === 'string'){
      const categories = category.toString().split(',')
      where.category = {is: {name: {in: categories}}}
    }
    if(search && typeof search === 'string'){
      where.title = {contains: search, mode: 'insensitive'}
    }
    const valid_sort_values = ['title', '-title', 'publishedYear', '-publishedYear', 'pages', '-pages']
    if(sort && typeof sort === 'string' && valid_sort_values.includes(sort)){
      if (sort.startsWith('-')){
        const sortParam = sort.slice(1)
        if(sortParam === 'title') orderBy.title = 'desc'
        if(sortParam === 'publishedYear') orderBy.publishedYear = 'desc'
        if(sortParam === 'pages') orderBy.pages = 'desc'
      }
      else{
        if(sort === 'title') orderBy.title = 'asc'
        if(sort === 'publishedYear') orderBy.publishedYear = 'asc'
        if(sort === 'pages') orderBy.pages = 'asc'
      }
      
    }
    if(year && typeof Number(year) === 'number'){
      where.publishedYear = Number(year)
    }
    if(minPages && typeof Number(minPages) === 'number'){
      where.pages = {gte: Number(minPages)}
    }
    const books = await prisma.book.findMany({where, orderBy, skip, take})
    return res.status(200).json({Books: books})
  }
  catch(error){
    next(error)
  } 
}

export async function getBookById(req: Request, res: Response, next: NextFunction){
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})

    const book = await prisma.book.findUnique({where: {id: id}})
    if(!book) return res.status(404).json({Error: `Book with id ${id} does not exist`})

    return res.status(200).json({info: "Book found", book: book})
  }
  catch(error){
    next(error)
  }
}

export async function getBookReaders(req: Request, res: Response, next: NextFunction) {
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})

    const book = await prisma.book.findUnique({where: {id: id}})
    if(!book) return res.status(404).json({Error: `Book with id ${id} does not exist`})

    const records = await prisma.borrowRecord.findMany({where: {bookId: id}, orderBy: {id: 'asc'}, include: {readers: {select: {firstName: true, lastName: true}}}})
    
    const readers = records.map((record) => [{readerId: record.readerId, firstName: record.readers.firstName, lastName: record.readers.lastName}])

    return res.status(200).json({book: book.title, readers: readers})
  }
  catch(error){
    next(error)
  }
}

export async function getRecentlyAddedBooks(req: Request, res: Response, next: NextFunction) {
  try{
    const books = await prisma.book.findMany({orderBy: {createdAt: 'desc'}, select: {id: true, author: {select: {name: true}}, title: true, createdAt: true}})
    return res.status(200).json({books})
  }
  catch(error){
    next(error)
  }
}


export async function getOldestBooks(req: Request, res: Response, next: NextFunction) {
  try{
    const books = await prisma.book.findMany({orderBy: {publishedYear: 'asc'}, select: {id: true, title: true, author: {select: {name: true}}, publishedYear: true}})
    return res.status(200).json({books})
  }
  catch(error){
    next(error)
  }
}

export async function updateBook(req: Request, res: Response, next: NextFunction) {
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})

    const body: Prisma.BookCreateInput = req.body
    if(!body) return res.status(400).json({Error: "Body must not be empty"})
    if(!body.author || !body.isbn || !body.pages || !body.publishedYear || !body.title) return res.status(400).json({Error: "author, isbn, pages, publishedYear and title are required"})

    const book = await prisma.book.update({where: {id: id}, data: body})

    return res.status(200).json({info: "Book updated successfully", updatedBook: book})
  }
  catch(error){
    next(error)
  }
}

export async function deleteBook(req: Request, res: Response, next: NextFunction) {
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})
      
    const book = await prisma.book.delete({where: {id: id}})

    return res.status(200).json({info: `Book: ${book.title} deleted successfully`})
  }
  catch(error){
    next(error)
  }
}

//Stats
export async function getTotalBookCount(req: Request, res: Response, next: NextFunction){
  try{
    const books = await prisma.book.count()
    return res.status(200).json({bookCount: books})
  }
  catch(error){
    next(error)
  }
}

export async function getAvailableBooks(req: Request, res: Response, next: NextFunction) {
  try{
    const books = await prisma.book.findMany({where: {available: true}, select: {title: true, id: true, author: {select: {name: true}}}, orderBy: {title: 'asc'}})
    return res.status(200).json({availableBooks: books})
  }
  catch(error){
    next(error)
  }
}

export async function getUnavailableBooks(req: Request, res: Response, next: NextFunction) {
  try{
    const books = await prisma.book.findMany({where: {available: false}, select: {title: true, id: true, author: {select: {name: true}}}, orderBy: {title: 'asc'}})
    return res.status(200).json({unavailableBooks: books})
  }
  catch(error){
    next(error)
  }
}

export async function getAveragePages(req: Request, res: Response, next: NextFunction) {
  try{
    const avgPages = await prisma.book.aggregate({_avg: {pages: true}})
    return res.status(200).json( {averagePages: avgPages._avg.pages})
  }
  catch(error){
    next(error)
  }
}

export async function getAllBookReaders(req: Request, res: Response, next: NextFunction) {
  try{
    const books = await prisma.book.findMany({orderBy: {title: 'asc'}})
    const borrowRecords = await prisma.borrowRecord.findMany({include: {readers: true}})

    const readersByBookId = borrowRecords.reduce((acc, record) => {
      const readerData = {
        readerId: record.readerId, 
        firstName: record.readers.firstName, 
        lastName: record.readers.lastName
      }
      const key = record.bookId
      if (!acc[key]) {
        acc[key] = []
      }
      
      acc[key].push(readerData)

      return acc
    }, {} as Record<number, Array<{readerId: number, firstName: string, lastName: string}>>)
    
    const bookObj = books.map((book) => ({
      title: book.title,
      readers: readersByBookId[book.id] ?? []
    }))
    return res.status(200).json({Books: bookObj})
  }
  catch(error){
    next(error)
  }
}