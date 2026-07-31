//backend/knexfile.js
//Esse arquivo é (O "Manual de Instruções"). O Knex é uma biblioteca que "traduz" JavaScript para SQL. Mas, para ele fazer isso, ele precisa saber como se conectar ao seu banco de dados.

//Sem ele, o Knex não sabe nem onde o banco está, muito menos como "conversar" com ele. Ele é o arquivo de configuração de infraestrutura do seu backend.

require('dotenv').config()

module.exports = {
  client: 'postgresql', //Diz para o Knex que você está usando postgresql.
  connection: { //Informa o endereço (host), porta, nome do banco, usuário e senha.
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    port: process.env.DB_PORT
  },
  pool: {
    min: 2,
    max: 10
  },
  migrations: { //Diz onde ficam os arquivos que criam as tabelas.
    tableName: 'knex_migrations',
    directory: './migrations' // Isso força a pasta a ser criada aqui
  }
}
