import { prisma, Prisma, pool } from "../src/config/prisma.js"

const defaultCategory: Prisma.CategoryCreateManyInput = {id: 0, name: "None"}

const authorData: Prisma.AuthorCreateInput[] = [
  {
    name: "Jane Austen",
    email: "jane.austen@example.com",
    books:{
      create: [{
        title: "Pride & Prejudice",
        isbn: "978-0141439518",
        publishedYear: 1813,
        pages: 270,
        category: {
          create:{
            name: "Romance"
          }
        }
      },
      {
        title: "Northanger Abbey",
        isbn: "978-0141439792",
        publishedYear: 1818,
        pages: 320,
        category: {
          create:{
            name: "Satire"
          }
        }
      },
    ]
    }
  },
  {
    name: "Herman Melville",
    email: "herman.melville@example.com",
    books:{
      create: [{
        title: "Moby-Dick; or, The Whale",
        isbn: "978-0140861723",
        publishedYear: 1851,
        pages: 635,
        category: {
          create:{
            name: "Adventure"
          }
        },
      },
      {
        title: "Pierre; or, The Ambiguities",
        isbn: "978-0140434842",
        publishedYear: 1852,
        pages: 417,
        category: {
          create:{
            name: "Gothic"
          }
        }
      }

    ]
    }
  },
]

const bookInstanceData: Prisma.BookInstanceCreateInput[] = [
  {
    book: {connect: {isbn: "978-0141439518"}}
  },
  {
    book: {connect: {isbn: "978-0141439792"}}
  },
  {
    book: {connect: {isbn: "978-0140861723"}}
  },
  {
    book: {connect: {isbn: "978-0140434842"}}
  },
]

const readerData: Prisma.ReaderCreateInput[] = [
  {
    firstName: "Rebecca",
    lastName: "Hartman",
    email: "rebecca.hartman@example.com",
    membershipNumber: 35462745387253
  },
  {
    firstName: "Donald",
    lastName: "Fisher",
    email: "donald.fisher@example.com",
    membershipNumber: 94637562534759
  },
]


async function seed(){
  console.log("\nStarting seeding...")
  
  const defCategory = await prisma.category.create({data: defaultCategory})
  console.log(`Default category with id ${defCategory.id} created`)

  for(const a of authorData){
    const author = await prisma.author.create({data: a})
    console.log(`Author with id ${author.id} created`)
  }
  for(const i of bookInstanceData){
    const instance = await prisma.bookInstance.create({data: i})
    console.log(`Book Copy with id ${instance.id} created`)
  }
  for(const r of readerData){
    const reader = await prisma.reader.create({data: r})
    console.log(`Reader with id ${reader.id} created`)
  }

  console.log("\n...Seeding finished")
}

seed().then(async () => {
    await prisma.$disconnect()
    await pool.end()
  }).catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    await pool.end()
    process.exit(1)
  });


