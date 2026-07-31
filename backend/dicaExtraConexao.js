//Nesse projeto tivemos muita dificuldade na parte em que fazíamos o login, espeficamente quando tentávamos fazer um usuário já cadastrado logar e ir para a página de 'dashboard' e também para quando o seu login desse um erro, que ele fosse barrado e não tivesse acesso ao dashboard. Isso aconteceu por problemas em configurar o arquivo 'db.js' e o '.env' corretamente! 

//Para evitar isso, vamos aprender o Padrão de Singleton ou Arquitetura de Centralização de Recursos.

/*
1. Centralize a Conexão (config/db.js).

O seu 'db.js' deve ser a única porta de entrada para o banco. Nenhum outro arquivo (como signing.js, usuario.js, etc.) deve saber como o banco se conecta (se é Pool, Knex, ou qual a senha). Eles apenas pedem a conexão pronta.

ex: //config/db.js
const knex = require('knex');
const config = require('../knexfile.js');

// O 'db' aqui é a instância global, criada apenas uma vez
const db = knex(config);

module.exports = db;
--------------------------------------------------------

2. O Fluxo de Inicialização.

No seu index.js, você apenas prepara o terreno. O segredo é carregar o '.env' (arquivo onde você define as variáveis de ambiente) logo no topo para que todos os outros arquivos, ao serem lidos, já saibam quem são as variáveis.

ex: //index.js
require('dotenv').config(); // Carrega TUDO do '.env' antes de qualquer outra coisa

const express = require('express');
const app = express();
...
---------------------------------------------------------

3. Como importar nos seus Controllers.

Sempre que você criar um novo arquivo em /api/, você faz o 'require' dessa instância pronta. Isso evita que você tenha múltiplos 'Pools' abertos, o que economiza memória e evita conflitos de autenticação no banco.

ex: //api/usuario.js
const db = require('../config/db'); //Pega a mesma conexão que o resto do app usa

module.exports = app => {
    const salvar = async (req, res) => {
        // Agora você tem acesso ao banco de forma consistente
        await db('users').insert(req.body);
    }
    return { salvar };
}
----------------------------------------------------------

Por que esse modelo é o melhor?
Manutenibilidade: Se um dia você decidir mudar de Postgres para MySQL, você só altera o knexfile.js. O restante do seu código (controllers, rotas) nem percebe que houve uma mudança.

Debug fácil: Como você centralizou o log de conexão (db.raw('SELECT 1')...), se o banco cair, você verá a mensagem no terminal apenas uma vez, em um único lugar.

Segurança: As credenciais ficam isoladas no .env e a conexão fica isolada no db.js. Isso evita que você espalhe senhas pelo código.

DICA ESMERALDA: para o próximo sempre que começar um projeto novo, faça o 'db.js' ser a segunda coisa que você cria (a primeira é o .env). Se o 'db.js' subir com sucesso no terminal, você sabe que 80% da infraestrutura do seu back-end está pronta e pode focar apenas na lógica de negócio sem medo de erros de conexão!
*/