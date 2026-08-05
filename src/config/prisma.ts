import dotenv from 'dotenv'
import { PrismaClient } from "../generated/prisma/client.js"
import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"

dotenv.config()
const dbUrl = process.env.DATABASE_URL
if(!dbUrl || typeof dbUrl !== "string"){
  throw new Error(`DATABASE_URL is not configured or is not a string`)
}
export const pool = new Pool({connectionString: dbUrl})
const adapter = new PrismaPg(pool)
export const prisma = new PrismaClient({adapter})

export {Prisma} from "../generated/prisma/client.js"
