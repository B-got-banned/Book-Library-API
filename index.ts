import { app } from "./src/app.js"
import { pool, prisma } from "./src/config/prisma.js"
const PORT = Number(process.env.PORT ?? 3000)

const server = app.listen(PORT, () => {
  console.log(`API is running on http://localhost:${PORT}`)
})

process.on('SIGINT', async () => {
  console.log("\n...Bye bye :)")
  await prisma.$disconnect()
  await pool.end()
  server.close(() => process.exit(0))
})