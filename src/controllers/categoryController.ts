import type { Request, Response, NextFunction } from "express"
import { Prisma, prisma } from "../config/prisma.js"


export async function createCategory(req: Request, res: Response, next: NextFunction){
  try{
    const body: Prisma.CategoryCreateInput = req.body
    if(!body) return res.status(400).json({Error: "Body must not be empty"})
    if(!body.name) return res.status(400).json({Error: "name is required"})

    const category = await prisma.category.create({data: body})
    return res.status(201).json({info: "Category added successfully", Category: category})
  }
  catch(error){
    next(error)
  }
}

export async function getCategory(req: Request, res: Response, next: NextFunction) {
  try{
    const categories = await prisma.category.findMany()
    return res.status(200).json({categories: categories})
  }
  catch(error){
    next(error)
  } 
}

export async function getCategoryById(req: Request, res: Response, next: NextFunction){
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})

    const category = await prisma.category.findUnique({where: {id: id}})
    if(!category) return res.status(404).json({Error: `Category with id ${id} does not exist`})

    return res.status(200).json({info: "Category found", category: category})
  }
  catch(error){
    next(error)
  }
}

export async function getCategoryBooks(req: Request, res: Response, next: NextFunction) {
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})

    const category = await prisma.category.findUnique({where: {id: id}})
    if(!category) return res.status(404).json({Error: `Category with id ${id} does not exist`})

    const books = await prisma.book.findMany({where: {categoryId: id}, orderBy: {id: 'asc'}, select: {title: true}})

    return res.status(200).json({category: category.name, books: books})
  }
  catch(error){
    next(error)
  }
}

export async function updateCategory(req: Request, res: Response, next: NextFunction) {
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})

    const body: Prisma.CategoryCreateInput = req.body
    if(!body) return res.status(400).json({Error: "Body must not be empty"})
    if(!body.name) return res.status(400).json({Error: "name is required"})

    const oldCategory = await prisma.category.findUnique({where: {id: id}})
    const category = await prisma.category.update({where: {id: id}, data: body})

    return res.status(200).json({info: "Category updated successfully", oldCategory: oldCategory?.name, updatedCategory: category.name})
  }
  catch(error){
    next(error)
  }
}

export async function deleteCategory(req: Request, res: Response, next: NextFunction) {
  try{
    const id = Number(req.params.id)
    if(Number.isNaN(id)) return res.status(400).json({Error: "id must be a number"})
      
    const category = await prisma.category.delete({where: {id: id}})

    return res.status(200).json({info: `Category ${category.name} deleted successfully`})
  }
  catch(error){
    next(error)
  }
}

//Stats
export async function getCategoryBookCount(req: Request, res: Response, next: NextFunction){
  try{
    const categories = await prisma.category.findMany({select: {name: true, id: true, books: {select: {id: true}}}, orderBy: {id: 'asc'}})

    const bookCount = categories.map((category) => category.books.length)
    const bookCategoryIds = categories.map((category) => category.books.map((book) => book.id))
    
    const categoryIds = categories.map((obj) => obj.id)
    const categoryNames = categories.map((obj) => obj.name)

    const categoryObj = Object.fromEntries(categoryIds.map((id, i) => [id, categoryNames[i]]))
    const bookCategoryObj = Object.fromEntries(bookCategoryIds.map((bookCategoryIdArr, i) => [i, bookCategoryIdArr.length]))

    const info = []
    const categoryKeys = Object.keys(categoryObj)

    for(let i = 0; i < categoryKeys.length; i++){
      const categoryKey = categoryKeys[i]
      if (categoryKey && Object.keys(bookCategoryObj).includes(categoryKey)){
        info.push({category: Object.values(categoryObj)[i], books: bookCount[i]})
      }
      else{
        info.push({category: categoryNames[i], books: 0})
      }
    }
    return res.status(200).json({info: info})
  }
  catch(error){
    next(error)
  }
}