//Middleware responsável por verificar se o usuário autenticado é administrador. Ela deve ser usada depois da middleware "auth", pois depende de "req.usuario".
function admin(req, res, next) {

    //Verifica se o usuário autenticado não é administrador.
    if (!req.usuario.admin) {
        return res.status(403).json({
            erro: "Acesso permitido apenas para administradores."
        });
    }

    //Se for administrador, permite que a requisição continue.
    next();
}

//Exporta a middleware para ser utilizada nas rotas.
module.exports = admin;
