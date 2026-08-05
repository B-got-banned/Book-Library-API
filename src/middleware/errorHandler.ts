import type { NextFunction, Request, Response } from "express"
import { Prisma } from "../config/prisma.js"
import { HttpError } from "http-errors"

const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof HttpError){
    return res.status(err.status).json({Error: err.message})
  } 
  if(err instanceof Prisma.PrismaClientKnownRequestError){
    if(err.code === 'P2002') return res.status(409).json({Error: "Value(s) must not be duplicated"})
    if(err.code === 'P2025') return res.status(404).json({Error: "Record not found"})
  }

  console.error(err.message)
  return res.status(500).json({Error: "Something went wrong :("})
}


export default errorHandler