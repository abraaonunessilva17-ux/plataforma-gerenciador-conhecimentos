//backend/config/db.js
//Esse arquivo é como (A "Chave de Acesso"). Se o knexfile.js é o manual, o db.js é a instância real da conexão.

{/*
Quando o seu projeto inicia, o arquivo db.js faz o seguinte:
Ele lê o knexfile.js (pega as instruções).
Ele chama a função knex(config) (inicia a conexão de verdade).
Ele exporta esse objeto knex pronto para ser usado no resto do projeto.
*/}

//Imagine que você precisa salvar um usuário no banco em um arquivo chamado 'user.js' e depois deletar um artigo em 'article.js'. Em vez de configurar a conexão do zero em cada arquivo, você apenas faz: const knex = require('../config/db'). 

//Você importa a mesma conexão que já foi estabelecida lá no começo. Isso economiza memória e deixa seu código organizado.

const config = require('../knexfile.js')
const knex = require('knex')

const db = knex(config);

// LOG PARA DEBUG (Verificar se a senha está chegando)
console.log("--- DEBUG CONEXÃO ---");
console.log("DB_USER:", process.env.DB_USER);
console.log("DB_PASS (lido):", process.env.DB_PASS ? "EXISTE" : "NÃO ENCONTRADO");
console.log("---------------------");


db.raw('SELECT 1')
    .then(() => console.log('✅ Conexão com o banco de dados estabelecida com sucesso!'))
    .catch(err => {
        console.error('❌ ERRO NA CONEXÃO COM O BANCO:', err.message);
        // Se der erro, ele vai imprimir exatamente qual o problema aqui
    });

module.exports = db