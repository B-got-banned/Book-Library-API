import type { Request, Response, NextFunction } from "express"
import { prisma } from "../config/prisma.js"
import type { BorrowRecord } from "../generated/prisma/client.js"

interface BorrowRecordBody{
  readerId: number
  bookId: number
}

export async function createBorrowRecord(req: Request, res: Response, next: NextFunction) {
  try{
    const body: BorrowRecordBody = req.body
    if(!body || Object.keys(body).length === 0) return res.status(400).json({Error: "Body must not be empty"})
    if(!body.bookId || !body.readerId) return res.status(400).json({Error: "Both readerId and bookId are required"})

    const reader = await prisma.reader.findUnique({where: {id: body.readerId}})
    const book = await prisma.book.findUnique({where: {id: body.bookId}})
    if(!reader) return res.status(404).json({Error: `Reader with id ${body.readerId} does not exist`})
    if(!book) return res.status(404).json({Error: `Book with id ${body.bookId} does not exist`})

    if(book.available === false) return res.status(403).json({Error: `Book with id ${book.id} is currently unavailable`})
      
    await prisma.book.update({where: {id: body.bookId}, data:{available: false}})

    const borrows = await prisma.borrowRecord.create({data: body})
    return res.status(201).json({info: `Book with id ${body.bookId} borrowed successfully`, borrowInfo: borrows})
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
    const book = await prisma.book.findUnique({where: {id: body.bookId}})
    if(!reader || !book) return res.status(404).json({Error: `Reader with id ${body.readerId} or book with id ${body.bookId} does not exist`})
    
    const returned = await prisma.borrowRecord.update({where: {id: id, readerId: body.readerId, bookId: body.bookId, returned: false}, data: {returned: true}})
    
    await prisma.book.update({where: {id: body.bookId}, data: {available: true}})
    
    return res.status(200).json({info: `Reader with id ${body.readerId} has successfully returned book with id ${body.bookId}`, bookReturnState: returned.returned})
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
    const record = await prisma.borrowRecord.findMany({where: {dueDate: {lt: now}, returned: false}, orderBy: {dueDate: 'asc'}, select: {books: {select: {id: true, title: true}}, dueDate: true, readers: {select: {firstName: true, lastName: true}}}})
    return res.status(200).json({overdueBookInfo: record})
  }
  catch(error){
    next(error)
  }
}