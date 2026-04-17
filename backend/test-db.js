require('dotenv').config();
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI;
console.log('URI:', uri ? 'Carregada' : 'NÃO CARREGADA');

const client = new MongoClient(uri);

async function test() {
  try {
    await client.connect();
    console.log('✅ Conectado ao MongoDB!');
    await client.close();
  } catch (err) {
    console.error('❌ Erro:', err.message);
  }
}
test();
