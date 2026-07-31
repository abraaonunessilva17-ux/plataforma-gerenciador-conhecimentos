//Nesse arquivo ficarão as funções referentes ao usuário. Ela é como se fosse a 'controller' que vimos nos projetos com mongoDB. Aqui ficam as funções essênciais de requisição.

//OBS: Nunca, jamais, salve a senha em texto puro no banco. Se o banco vazar (ou alguém tiver acesso ao pgAdmin), a senha de todo mundo estará lá, legível. Você deve usar uma biblioteca chamada bycript para gerar um "hash" da senha antes do 'insert'. 

//Com o bycript o 'user.password' que chega vira algo como $2b$10$XyZ.... Ninguém consegue ler, mas o sistema consegue verificar se a senha está correta na hora do login. Para isso você precisará instalar: npm install bcrypt-nodejs

const bcrypt = require('bcrypt-nodejs'); // Não esqueça de importar o bcrypt!

module.exports = app => {
    const salvar = async (req, res) => {
        
        //Mantendo seu objeto original, mas garantindo que o admin venha do body
        const user = {
            name: req.body.name,
            email: req.body.email,
            password: req.body.password,
            admin: req.body.admin
        } //Por uma questão de segurança, em 'user' salvamos somente os campos que iremos usar nas validações. Campos (nome, email, password).

        console.log('Chegou na rota salvar!')
        console.log('Senha:', user.password);
        console.log('Confirmação:', req.body.confirmPassword);

        if(!user.name || !user.name.trim()) //Se não tiver o 'nome' do usuário cadastrado..
            return res.status(400).send('Nome é obrigatório'); //Retorna erro 400 e a mensagem de erro!
        if(!user.email) //Se não tiver um e-mail..
            return res.status(400).send('Insira um e-mail!');
        if(!user.email.includes('@')) //Se o e-mail não incluir o '@'..
            return res.status(400).send('E-mail inválido');
        if(!user.password) //Se não tiver uma senha..
            return res.status(400).send('Insira uma senha!');
        {/*if(user.password !== req.body.confirmPassword) //Se a senha inserida não conferir com a cadastrada.
            return res.status(400).send(`Erro: As senhas não conferem.`);*/} //Comentando essa validação, pois o front-end já faz isso. Não podemos validar duas vezes.

        const salt = bcrypt.genSaltSync(10) //Aqui encriptamos a senha. Isso significa que você consegue transformar "senha123" em "hashxyz", mas não consegue transformar "hashxyz" de volta em "senha123".
        user.password = bcrypt.hashSync(user.password, salt) //Aqui passamos a senha no bycript. 
        
        try {
            //Abaixo faremos uma validação para impedir que alguém se cadastre um segunda vez, para impedir dados duplicados.
            const UsuarioVindoDoBanco = await app.db('users').where({ email: user.email}).first() //Nessa const dizemos: Que na tabela 'users' buscaremos na coluna 'email' o valor de email digitado pelo usuário que já se cadastrou. E com o first() no fim dizemos: Pegaremos SOMENTE um usuário que o seu e-mail já estava cadastrado. 
            if(UsuarioVindoDoBanco) //Se UsuarioVindoDoBanco for true, ou seja, se ele já estiver no banco..
                return res.status(400).send('Usuário já cadastrado'); //Mostra esse erro.

            // CORREÇÃO: Passando os campos explicitamente para evitar erro de coluna.OBS: Isso deu um erro gigante na 1° vez, vc precisa passar exatamente quais dados quer salvar.
            await app.db('users').insert({
                name: user.name,
                email: user.email,
                password: user.password,
                admin: user.admin
            }); 
            
            res.status(200).send('Cadastrado com sucesso.')
            //Se o usuário não estiver cadastrado ele é inserido no banco.
            console.log(req.body);
        }
        catch (erro) {
            res.status(500).send(erro) //Se houver algum erro do banco em si durante o processo! Ex: Queda de internet ou outro.
        }
    }

    const buscar = async (req, res) => {
        try {
            const users = await app.db('users').select('id', 'name', 'email', 'admin') //Adicionei admin aqui
            res.json(users); //Aqui estamos retornando os dados dos usuários no formato JSON para o front-end.
        } 
        catch (erro) {
            res.status(500).send(erro);
        }
    }

    const buscarPorId = async (req, res) => {
    try {
        const id = Number(req.params.id); //Pegamos o 'id' do usuário pela URL da requisição.

        const usuario = await app.db('users')
            .select('id', 'name', 'email', 'admin')
            .where({ id })
            .first();

        if (!usuario) {
            return res.status(404).send('Usuário não encontrado.');
        }

        res.json(usuario);

    } catch (erro) {
        res.status(500).send(erro);
    }
    }

    const excluir = async (req, res) => {
        const id = req.params.id; //Pegamos o id do usuário da 'URL' da requisição. 
        
        try {
           const user = await app.db('users').where({id: id}).del(); //Estamos indo até a tabela usuarios e apagando esse usuário atual! Note o {id: id}, isso quer dizer que excluímos o usuário que possui o id atual, ou seja, ele mesmo.
           res.status(200).send("Usuário Excuído.");
        } 
        catch(erro) {
           res.status(400).send(erro);
        }
    }

    const editar = async (req, res) => {

        const user = {
            id: req.body.id,
            name: req.body.name,
            email: req.body.email,
            admin: req.body.admin
        } //Para pegar os dados do usuário pelo body da requisição. Por uma questão de segurança passamos aqui somente os campos que usaremos na validação.

       if(req.params.id) user.id = Number(req.params.id);  //Validamos se o usuário possui 'id', se tiver é modo de edição. Se não, é criação e retornará um erro!

        if(!user.name || !user.name.trim()) //Se não tiver o 'nome' do usuário cadastrado..
            return res.status(400).send('Nome é obrigatório'); //Retorna erro 400 e a mensagem de erro!
        if(!user.email) //Se não tiver um e-mail..
            return res.status(400).send('Insira um e-mail!');
        if(!user.email.includes('@')) //Se o e-mail não incluir o '@'..
            return res.status(400).send('E-mail inválido');

        const consultaId = await app.db('users').where({ id: user.id}).first(); //Verificamos se o usuário que será editado existe no banco.

        if(!consultaId) { //Se o usuário que está sendo editado não existir no banco..
            return res.status(400).send("Usuário não encontrado.")
        }

        console.log("user.id:", user.id, typeof user.id);
        console.log("user.email:", user.email);

        const consultaEmail = await app.db('users').where({ email: user.email}).first(); //Aqui em 'consultaUser' fizemos uma busca na tabela 'users' pelo email do usuário, verificamos se o 'email' do banco é o mesmo que o 'email do usuário atual/user', e pegamos o 1° resultado.

        console.log("consultaEmail:", consultaEmail);
        console.log("consultaEmail.id:", consultaEmail?.id, typeof consultaEmail?.id);

        if(consultaEmail && consultaEmail.id !== user.id) { //Se o 'email do banco' for o mesmo do 'usuário atual' e se o 'usuário cadastrado com esse e-mail' for diferente do 'usuário atual' (o que está em edição)..
        return res.status(400).send("Já possui um outro usuário cadastrado.");
        } else {
             await app.db('users').where({id: user.id}).update({name: user.name, email: user.email, admin: user.admin}); //Aqui editamos os campos que queremos. Note que a senha não é mexida aqui, será mais pra frente.

             res.status(200).send("Usuário Atualizado."); 
        }

    }
    return { salvar, buscar, buscarPorId, excluir, editar};
}