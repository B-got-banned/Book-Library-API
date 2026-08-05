import type { Request, Response, NextFunction } from "express"
import { Prisma, prisma } from "../config/prisma.js"


export async function createAuthor(req: Request, res: Response, next: NextFunction){
  try{
    const body: Prisma.AuthorCreateInput  = req.body
    if(!body) return res.status(400).json({Error: "Body must not be empty"})
    if(!body.name || !body.email) return res.status(400).json({Error: "Both name and email are required"})

    const author = await prisma.author.create({data: body})
    return res.status(201).json({info: "Author added successfully", Author: author})
  }
  catch(error){
    next(error)
  }
}

export async function getAuthors(req: Request, res: Response, next: NextFunction) {
  try{
    const authors = await prisma.author.findMany()
    return res.status(200).json({"Author(s)": authors})
  }
  catch(error){
    next(error)
  } 
}

export async function getAuthorById(req: Request, res: Response, next: NextFunction){
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})

    const author = await prisma.author.findUnique({where: {id: id}})
    if(!author) return res.status(404).json({Error: `Author with id ${id} does not exist`})

    return res.status(200).json({info: "Author found", author: author})
  }
  catch(error){
    next(error)
  }
}

export async function getAuthorBooks(req: Request, res: Response, next: NextFunction) {
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})

    const author = await prisma.author.findUnique({where: {id: id}})
    if(!author) return res.status(404).json({Error: `Author with id ${id} does not exist`})

    const books = await prisma.book.findMany({where: {authorId: id}, orderBy: {id: 'asc'}, select: {title: true} })

    return res.status(200).json({author: author.name, books: books})
  }
  catch(error){
    next(error)
  }
}

export async function updateAuthor(req: Request, res: Response, next: NextFunction) {
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})

    const body: Prisma.AuthorCreateInput = req.body
    if(!body) return res.status(400).json({Error: "Body must not be empty"})
    if(!body.name || !body.email) return res.status(400).json({Error: "Both name and email are required"})

    const author = await prisma.author.update({where: {id: id}, data: body})

    return res.status(200).json({info: "Author updated successfully", updatedAuthor: author})
  }
  catch(error){
    next(error)
  }
}

export async function deleteAuthor(req: Request, res: Response, next: NextFunction) {
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})
      
    const author = await prisma.author.delete({where: {id: id}})

    return res.status(200).json({info: `Author ${author.name} deleted successfully`})
  }
  catch(error){
    next(error)
  }
}

//Stats
export async function getAuthorBookCount(req: Request, res: Response, next: NextFunction){
  try{
    const books = await prisma.book.groupBy({by: ['authorId'], _count: {id: true}, orderBy: {authorId: 'asc'}})
    const authors = await prisma.author.findMany({orderBy: {id: 'asc'}})

    const bookCount = books.map((obj) => obj._count.id)
    const bookAuthorIds = books.map((obj) => obj.authorId)
    
    const authorIds = authors.map((obj) => obj.id)
    const authorNames = authors.map((obj) => obj.name)

    const authorObj = Object.fromEntries(authorIds.map((id, i) => [id, authorNames[i]]))
    const bookAuthorObj = Object.fromEntries(bookAuthorIds.map((id, i) => [id, bookCount[i]]))

    const info = []
    const authorKeys = Object.keys(authorObj)

    for(let i = 0; i < authorNames.length; i++){
      const authorKey = authorKeys[i]
      if (authorKey && Object.keys(bookAuthorObj).includes(authorKey)){
        info.push({author: authorNames[i], books: bookCount[i]})
      }
      else{
        info.push({author: authorNames[i], books: 0})
      }
    }
    return res.status(200).json({info: info})
  }
  catch(error){
    next(error)
  }
}