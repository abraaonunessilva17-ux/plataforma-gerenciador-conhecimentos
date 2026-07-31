//Middleware responsável por verificar se a requisição foi feita por um usuário autenticado. Ela valida o token enviado pelo cliente e identifica quem é o usuário. A verificação de administrador será feita em outro middleware.

const jwt = require('jsonwebtoken');

function autenticar(req, res, next) {
    console.log("AUTH EXECUTOU");

    const authHeader = req.headers.authorization; //Pega o cabeçalho 'Authorization' da requisição.

    if (!authHeader) {  //Se não existir token, bloqueia a requisição.
        return res.status(401).json({
            erro: "Token não informado"
        });
    }

    const token = authHeader.split(" ")[1]; //Extrai apenas o token ("Bearer xxxxxxxxx").

    try {
        //Verifica se o token é válido usando a chave secreta.
        const usuario = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.usuario = usuario; //Salva os dados do usuário na requisição para uso nas próximas etapas. 

        next(); //Permite que a requisição continue para a próxima middleware ou controller.

    } catch(error) {
        //Se o token for inválido ou expirado, bloqueia a requisição.
        return res.status(401).json({
            erro: "Token inválido"
        });

    }
}

//Exporta a middleware para ser usada nas rotas.
module.exports = autenticar;