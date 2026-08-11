import type { Request, Response, NextFunction } from "express"
import { Prisma, prisma } from "../config/prisma.js"


export async function createBook(req: Request, res: Response, next: NextFunction){
  try{
    const body: Prisma.BookCreateInput = req.body
    if(!body || Object.keys(body).length === 0) return res.status(400).json({Error: "Body must not be empty"})
    if(!body.author || !body.isbn || !body.pages || !body.publishedYear || !body.title) return res.status(400).json({Error: "author, isbn, pages, publishedYear and title are required"})

    const book = await prisma.book.create({data: body})
    //Adds book copy/copy as soon as a book is created
    await prisma.bookInstance.create({data: {isbn: book.isbn}})
    return res.status(201).json({info: "Book added successfully", Book: book})
  }
  catch(error){
    next(error)
  }
}

export async function createBookCopy(req: Request, res: Response, next: NextFunction){
  try{
    const body: Prisma.BookInstanceCreateInput = req.body
    if(!body || Object.keys(body).length === 0) return res.status(400).json({Error: "Body must not be empty"})
    if(!body.book) return res.status(400).json({Error: "book is required"})

    const instance = await prisma.bookInstance.create({data: body})
    const book = await prisma.book.findUnique({where: {isbn: instance.isbn}})
    return res.status(201).json({info: `Copy of ${book?.title} added successfully`, bookCopy: instance})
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
        if(available.toString().toLowerCase() === 'true'){
          where.bookInstances = {
            some: {
              available: true
            }
          }
        }
        else if(available.toString().toLowerCase() === 'false'){
          where.bookInstances = {
            every: {
              available: false
            }
          }
      }
      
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
    const yearNumber = Number(year)
    if(year && !Number.isNaN(yearNumber)){
      where.publishedYear = Number(year)
    }
    const minPagesNumber = Number(minPages)
    if(minPages && !Number.isNaN(minPagesNumber)){
      where.pages = {gte: Number(minPages)}
    }
    const books = await prisma.book.findMany({where, orderBy, skip, take, include: {_count: {select: {bookInstances: true}}}})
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

    const copy = await prisma.bookInstance.findUnique({where: {id: id}})
    if(!copy) return res.status(404).json({Error: `Book copy with id ${id} does not exist`})
    
    const book = await prisma.book.findUnique({where: {isbn: copy.isbn}})
    return res.status(200).json({info: "Copy found", book: book, copyId: copy.id})
  }
  catch(error){
    next(error)
  }
}


export async function getBookReaders(req: Request, res: Response, next: NextFunction) {
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})

    const copy = await prisma.bookInstance.findUnique({where: {id: id}})

    if(!copy) return res.status(404).json({Error: `Copy with id ${id} does not exist`})
    const book = await prisma.book.findUnique({where: {isbn: copy?.isbn}})
  
    const records = await prisma.borrowRecord.findMany({where: {bookId: id}, orderBy: {id: 'asc'}, include: {readers: {select: {firstName: true, lastName: true}}}})
    
    const readers = records.map((record) => ({readerId: record.readerId, readerName: `${record.readers.firstName} ${record.readers.lastName}`, copyId: record.bookId}))

    return res.status(200).json({book: book?.title, readers: readers})
  }
  catch(error){
    next(error)
  }
}

export async function getRecentlyAddedBooks(req: Request, res: Response, next: NextFunction) {
  try{
    const books = await prisma.book.findMany({orderBy: {createdAt: 'desc'}, select: {title: true, isbn: true, author: {select: {name: true}}, createdAt: true}})
    return res.status(200).json({books})
  }
  catch(error){
    next(error)
  }
}


export async function getOldestBooks(req: Request, res: Response, next: NextFunction) {
  try{
    const books = await prisma.book.findMany({orderBy: {publishedYear: 'asc'}, select: {title: true, isbn: true, author: {select: {name: true}}, publishedYear: true}})
    return res.status(200).json({books})
  }
  catch(error){
    next(error)
  }
}

export async function updateBook(req: Request, res: Response, next: NextFunction) {
  try{
    const isbn = req.params.isbn?.toString()

    const body: Prisma.BookUpdateInput = req.body
    if(!body || Object.keys(body).length === 0) return res.status(400).json({Error: "Body must not be empty"})
    
    const book = await prisma.book.update({where: {isbn: isbn}, data: body})

    return res.status(200).json({info: "Book updated successfully", updatedBook: book})
  }
  catch(error){
    next(error)
  }
}

export async function deleteBook(req: Request, res: Response, next: NextFunction) {
  try{
    const isbn = req.params.isbn?.toString()

    const book = await prisma.book.delete({where: {isbn: isbn}})

    return res.status(200).json({info: `Book: ${book.title} deleted successfully`})
  }
  catch(error){
    next(error)
  }
}

export async function deleteBookCopy(req: Request, res: Response, next: NextFunction){
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})
    
    const copy = await prisma.bookInstance.delete({where: {id: id}, include: {book: {select: {category: true}}}})
    await prisma.book.update({where: {isbn: copy.isbn}, data: {category: {connect: {id: copy.book.category.id}}}})
    return res.status(200).json({info: `Copy with id ${id} deleted successfully`})
  }
  catch(error){
    next(error)
  }
}

//Stats
export async function getTotalBookCount(req: Request, res: Response, next: NextFunction){
  try{
    const books = await prisma.book.count()
    const copies = await prisma.bookInstance.count()
    return res.status(200).json({bookCount: books, copies: copies})
  }
  catch(error){
    next(error)
  }
}

export async function getAvailableBooks(req: Request, res: Response, next: NextFunction) {
  try{
    const books = await prisma.bookInstance.findMany({where: {available: true}, include: {book: {select: {title: true, isbn: true, author: {select: {name: true}}},}}, orderBy: {id: 'asc'}})

    const availableBooks = books.map((book) => ({title: book.book.title, author: book.book.author.name, isbn: book.isbn, copyId: book.id}))

    return res.status(200).json({availableBooks: availableBooks})
  }
  catch(error){
    next(error)
  }
}

export async function getUnavailableBooks(req: Request, res: Response, next: NextFunction) {
  try{
    const books = await prisma.bookInstance.findMany({where: {available: false}, include: {book: {select: {title: true, isbn: true, author: {select: {name: true}}},}}, orderBy: {id: 'asc'}})

    const unavailableBooks = books.map((book) => ({title: book.book.title, author: book.book.author.name, isbn: book.isbn, copyId: book.id}))

    return res.status(200).json({unavailableBooks: unavailableBooks})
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
    const books = await prisma.book.findMany({orderBy: {title: 'asc'}, include: {bookInstances: true}})
    const borrowRecords = await prisma.borrowRecord.findMany({include: {readers: true}})

    const readerDetails = borrowRecords.map((record) => ({readerId: record.readerId, readerName: `${record.readers.firstName} ${record.readers.lastName}`, copyId: record.bookId}))
    const bookDetails = books.map((book) => ({bookTitle: book.title, copyIds: book.bookInstances.map((instances) => instances.id)}))

    const bookReaders: Array<{title: string, readers: Array<{readerId: number, readerName: string, copyId: number}>}> = []
    for (const bookDetail of bookDetails){
      let readersArr: Array<{readerId: number, readerName: string, copyId: number}> = []
      for (const readerDetail of readerDetails){
        if(bookDetail.copyIds.includes(readerDetail.copyId)){
            readersArr.push({readerId: readerDetail.readerId, readerName: readerDetail.readerName, copyId: readerDetail.copyId})
        }
      }
      bookReaders.push({title: bookDetail.bookTitle, readers: readersArr})
    }
    return res.status(200).json({Books: bookReaders})
  }
  catch(error){
    next(error)
  }
}