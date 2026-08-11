import type { Request, Response, NextFunction } from "express"
import { Prisma, prisma } from "../config/prisma.js"


export async function createReader(req: Request, res: Response, next: NextFunction){
  try{
    const body: Prisma.ReaderCreateInput = req.body
    if(!body || Object.keys(body).length === 0) return res.status(400).json({Error: "Body must not be empty"})
    if(!body.firstName || !body.lastName || !body.email || !body.membershipNumber) return res.status(400).json({Error: "firstName, lastName, email and membershipNumber are required"})

    const reader = await prisma.reader.create({data: body})
    return res.status(201).json({info: "Reader added successfully", Reader: reader})
  }
  catch(error){
    next(error)
  }
}

export async function getReaders(req: Request, res: Response, next: NextFunction) {
  try{
    const readers = await prisma.reader.findMany()
    return res.status(200).json({"Reader(s)": readers})
  }
  catch(error){
    next(error)
  } 
}

export async function getReaderById(req: Request, res: Response, next: NextFunction){
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})

    const reader = await prisma.reader.findUnique({where: {id: id}})
    if(!reader) return res.status(404).json({Error: `Reader with id ${id} does not exist`})

    return res.status(200).json({info: "Reader found", reader: reader})
  }
  catch(error){
    next(error)
  }
}

export async function getReaderBooks(req: Request, res: Response, next: NextFunction) {
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})

    const reader = await prisma.reader.findUnique({where: {id: id}})
    if(!reader) return res.status(404).json({Error: `Reader with id ${id} does not exist`})

    const bookRecord = await prisma.borrowRecord.findMany({where: {readerId: id}, orderBy: {id: 'asc'}})
    const bookIds = bookRecord.map((record) => record.bookId)
    const bookObj = await prisma.bookInstance.findMany({where: {id: {in: bookIds}}, orderBy: {id: 'asc'}, include: {book: {select: {title: true}}}})

    return res.status(200).json({reader: `${reader.firstName} ${reader.lastName}`, borrowedBooks: bookObj})
  }
  catch(error){
    next(error)
  }
}

export async function updateReader(req: Request, res: Response, next: NextFunction) {
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})

    const body: Prisma.ReaderUpdateInput = req.body
    if(!body || Object.keys(body).length === 0) return res.status(400).json({Error: "Body must not be empty"})
    
    const prevReader = await prisma.reader.findUnique({where: {id: id}})
    if(!prevReader) return res.status(404).json({Error: `Reader with id ${id} does not exist`})
    
    if(body.firstName === prevReader?.firstName) return res.status(400).json({Error: "The value of firstName must be modified"})
    if(body.lastName === prevReader?.lastName) return res.status(400).json({Error: "The value of lastName must be modified"})
    if(body.email === prevReader?.email) return res.status(400).json({Error: "The value of email must be modified"})
    if(body.membershipNumber === prevReader?.membershipNumber) return res.status(400).json({Error: "The value of membershipNumber must be modified"})
    const reader = await prisma.reader.update({where: {id: id}, data: body})

    return res.status(200).json({info: "Reader updated successfully", updatedReader: reader})
  }
  catch(error){
    next(error)
  }
}

export async function deleteReader(req: Request, res: Response, next: NextFunction) {
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})
      
    const reader = await prisma.reader.delete({where: {id: id}})

    return res.status(200).json({info: `Reader ${reader.firstName} ${reader.lastName} deleted successfully`})
  }
  catch(error){
    next(error)
  }
}