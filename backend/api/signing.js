//Esse arquivo/controller será resposável pela parte de Login! Você já tem a tabela de usuários com todos os dados deles, o que você fará aqui é apenas uma busca por 'email' e 'senha'.

//Na prática funcionará assim: Faremos uma busca no banco de dados pelo usuário que tem o e-mail enviado. Após isso temos uma 'verificação', será comparada a senha que foi enviada com a senha (criptografada) que está salva no banco. E por fim temos uma resposta, se tudo bater, será devolvido um Token(JWT) 'Json Web Token'. Se não bater, ela devolve um erro 401 (Não autirizado).

//Para isso precisaremos instalar o JWT (JSON Web Token)pela biblioteca 'jsonwebtoken' no back-end. Usaremos o 'bycript' que já vimos. E usaremos um Middleware de autenticação, que funciona como um filtro que verifica se o token que o usuário está enviando é válido antes de deixar ele salvar um artigo.

const bcrypt = require('bcrypt-nodejs'); //Isso é o criptografador senhas.
const jwt = require('jsonwebtoken'); //Aqui referenciamos o Json Web Token. Ele cria o token criptografado que servirá de 'carteirinha' para o usuário logado.
const db = require('../config/db'); //IMPORTA A CONEXÃO JÁ CONFIGURADA. Isso importa a conxeção com o banco de dados que já foi configurado no arquivo db.js. 


module.exports = app => {
    const signin = async (req, res) => {
       const { email, password } = req.body; //Aqui é onde os dados que o usuário digitou no seu page.tsx chegam. Os campos que ele possui são 'email' e 'password'.

        try {
             const usuario = await db('users').where({email: email}).first() //Aqui é onde o knex faz a busca no banco de dados. Ele vai na tabela 'users' e procura o primeiro registro que tenha o email igual ao que foi digitado. O resultado será armazenado na variável 'resultado'.

             if(!usuario) {
                return res.status(401).json({ erro: "Usuário ou senha inválidos" });
             }

             // DEBUG: Vamos ver o que está acontecendo no terminal do seu Back-end
             console.log("Senha digitada:", password);
             console.log("Hash no banco:", usuario.password);

             const senhaValida = bcrypt.compareSync(password, usuario.password); //bcrypt.compare: Ele pega a senha do formulário e a do banco, faz uma mágica matemática e diz: "Sim, elas são a mesma" ou "Não, essa senha está errada".

             console.log("A senha é válida?", senhaValida); // Isso vai imprimir true ou false

             if(!senhaValida) {
                return res.status(401).json({ erro: "Usuário ou senha inválidos" });
             }

             const token = jwt.sign({ id: usuario.id, admin: usuario.admin }, process.env.JWT_SECRET, { expiresIn: '1h' } 
             ); //Payload ({ id: usuario.id }): É o dado que guardamos dentro do token, passamos o admin também, pois limitamos o acesso de quem não é admin. O ID é o mais importante, pois é com ele que saberemos quem é o usuário depois. Secret (process.env.JWT_SECRET): É o "tempero" secreto. Sem ele, o token não é válido.

             //expiresIn: '1h': Isso diz que o token morre em 1 hora. Isso é excelente para segurança: se alguém roubar o token, ele só funciona por pouco tempo.

             return res.json({ token, id: usuario.id, name: usuario.name, email: usuario.email, admin: usuario.admin }); //Retornamos o token, o id, nome do usuário, seu email e valor de 'admin' para o front.

        } catch(erro) {
           console.log("--- ERRO INTERNO OCORREU ---");
           console.error(erro); // Isso DEVE aparecer no terminal
           return res.status(500).json({ 
           erro: "O servidor falhou: " + erro.message,
           detalhe: erro.stack // Isso vai nos dizer a linha exata do erro
        });
        }
    }
    
    return {signin}; 
}


//Antes de importar o 'db' no topo, isso aqui estava importado no topo.
/*
const { Pool } = require('pg'); //É a conexão com o banco de dados PostgreSQL. O Pool gerencia várias conexões ao mesmo tempo, mantendo o banco "ligado" e pronto para responder.


const pool = new Pool(); //Instância única
*/