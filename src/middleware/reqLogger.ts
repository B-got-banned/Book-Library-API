import type { Request, Response, NextFunction } from "express";

function logger(req: Request, res: Response, next: NextFunction){
  const timestamp = new Date().toISOString()
  console.log(`${req.method} request made to ${req.path} on ${req.ip} ${timestamp}`)
  next()
}

export default logger