const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testConnection() {
  try {
    console.log(' Tentative de connexion à Supabase');
    const result = await prisma.$queryRaw`SELECT 1`;
    console.log(' La connexion est bien réussie !');
    process.exit(0);
  } catch (error) {
    console.error(' Erreur de connexion :');
    console.error(error.message);
    process.exit(1);
  }
}

testConnection();
