import type { Request, Response, NextFunction } from "express"
import { prisma } from "../config/prisma.js"
import type { BorrowRecord } from "../generated/prisma/client.js"

interface BorrowRecordBody{
  readerId: number
  bookId: number
  borrowedAt?: string
}

export async function createBorrowRecord(req: Request, res: Response, next: NextFunction) {
  try{
    const body: BorrowRecordBody = req.body
    if(!body || Object.keys(body).length === 0) return res.status(400).json({Error: "Body must not be empty"})
    if(!body.bookId || !body.readerId) return res.status(400).json({Error: "Both readerId and bookId are required"})

    const reader = await prisma.reader.findUnique({where: {id: body.readerId}})
    const book = await prisma.bookInstance.findUnique({where: {id: body.bookId}})

    if(!reader) return res.status(404).json({Error: `Reader with id ${body.readerId} does not exist`})
    if(!book) return res.status(404).json({Error: `Book copy with id ${body.bookId} does not exist`})

    const bookInfo = await prisma.book.findUnique({where: {isbn: book?.isbn}})
    if(book.available === false) return res.status(403).json({Error: `Copy of ${bookInfo?.title} with id ${book.id} is currently unavailable`})
      
    await prisma.bookInstance.update({where: {id: body.bookId}, data:{available: false}})

    const borrows = await prisma.borrowRecord.create({data: body, include: {bookInstance: {include: {book: {select: {title: true}}}}}})
    const borrowInfo = {book: borrows.bookInstance.book.title, bookId: borrows.bookId, borrowId: borrows.id, readerId: borrows.readerId, borrowedAt: borrows.borrowedAt, dueDate: borrows.dueDate, returned: borrows.returned}
    return res.status(201).json({info: `Copy of ${bookInfo?.title} with id ${book.id} borrowed successfully`, borrowInfo: borrowInfo})
  }
  catch(error){
    next(error)
  }
  
}

export async function returnBook(req: Request, res: Response, next: NextFunction){
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})
    
    const body: BorrowRecordBody = req.body
    if(!body) return res.status(400).json({Error: "Body must not be empty"})
    if(!body.bookId || !body.readerId) return res.status(400).json({Error: "Both readerId and bookId are required"})

    const reader = await prisma.reader.findUnique({where: {id: body.readerId}})
    const book = await prisma.bookInstance.findUnique({where: {id: body.bookId}})
    if(!reader || !book) return res.status(404).json({Error: `Reader with id ${body.readerId} or book copy with id ${body.bookId} does not exist`})
    
    const returned = await prisma.borrowRecord.update({where: {id: id, readerId: body.readerId, bookId: body.bookId, returned: false}, data: {returned: true}})
    
    await prisma.bookInstance.update({where: {id: body.bookId}, data: {available: true}})
    
    return res.status(200).json({info: `Reader with id ${body.readerId} has successfully returned book copy with id ${body.bookId}`, bookReturnState: returned.returned})
  }
  catch(error){
    next(error)
  }
}

export async function getBorrowedBooks(req: Request, res: Response, next: NextFunction) {
  try{
    const beenReturned = req.query.returned
    const returnedTrue = (typeof beenReturned === 'string' && beenReturned.toLowerCase() === 'true') ? true : beenReturned
    const returned = (typeof beenReturned === 'string' && beenReturned.toLowerCase() === 'false') ? false : returnedTrue
    let records: BorrowRecord[]
    if(beenReturned){
      if(typeof returned !== 'boolean') return res.status(400).json({Error: `returned parameter must be true or false`})
      records = await prisma.borrowRecord.findMany({where: {returned: returned}})
      return res.status(200).json({borrowRecords: records})
    }
    records = await prisma.borrowRecord.findMany()
    return res.status(200).json({borrowRecords: records})
  }
  catch(error){
    next(error)
  }
  
}

export async function getOverdueBooks(req: Request, res: Response, next: NextFunction) {
  try{
    const now = new Date()
    const record = await prisma.borrowRecord.findMany({where: {dueDate: {lt: now}, returned: false}, orderBy: {dueDate: 'asc'}, select: {dueDate: true, readers: {select: {id: true, firstName: true, lastName: true}}, returned: true}})
    return res.status(200).json({overdueBookInfo: record})
  }
  catch(error){
    next(error)
  }
}