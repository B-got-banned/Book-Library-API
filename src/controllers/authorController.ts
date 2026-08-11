import type { Request, Response, NextFunction } from "express"
import { Prisma, prisma } from "../config/prisma.js"


export async function createAuthor(req: Request, res: Response, next: NextFunction){
  try{
    const body: Prisma.AuthorCreateInput  = req.body
    if(!body || Object.keys(body).length === 0) return res.status(400).json({Error: "Body must not be empty"})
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

    const books = await prisma.book.findMany({where: {authorId: id}, orderBy: {title: 'asc'}, include: {bookInstances: true}})
    const bookDetails = books.map((book) => ({title: book.title, isbn: book.isbn, publishedYear: book.publishedYear, pages: book.pages, authorId: book.authorId, categoryId: book.categoryId, copies: book.bookInstances.length, createdAt: book.createdAt, updatedAt: book.updatedAt}))

    return res.status(200).json({author: author.name, books: bookDetails})
  }
  catch(error){
    next(error)
  }
}

export async function updateAuthor(req: Request, res: Response, next: NextFunction) {
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})

    const body: Prisma.AuthorUpdateInput = req.body
    if(!body || Object.keys(body).length === 0) return res.status(400).json({Error: "Body must not be empty"})
    
    const prevAuthor = await prisma.author.findUnique({where: {id: id}})
    if(body.name === prevAuthor?.name) return res.status(400).json({Error: "The value of name must be modified"})
    if(body.email === prevAuthor?.email) return res.status(400).json({Error: "The value of email must be modified"})
    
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
    const books = await prisma.book.findMany()
    const authors = await prisma.author.findMany({orderBy: {id: 'asc'}})

    const bookAuthorIds = books.map((book) => book.authorId)
    
    const authorIds = authors.map((author) => author.id)
    const authorNames = authors.map((author) => author.name)

    const authorObj = Object.fromEntries(authorIds.map((id, i) => [id, authorNames[i]]))

    const info = []
    const authorKeys = Object.keys(authorObj).map(Number)

    for(let i = 0; i < authorNames.length; i++){
      const authorKey = authorKeys[i]
      let bookCount = 0
      for(let id of bookAuthorIds){
        if(authorKey === id){
          bookCount += 1
        }
      }
      info.push({author: authorNames[i], books: bookCount})
    }
    return res.status(200).json({info: info})
  }
  catch(error){
    next(error)
  }
}