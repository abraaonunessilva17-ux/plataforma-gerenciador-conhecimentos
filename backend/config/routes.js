//Esse arquivo é responsável por cofigurar quais rotas/URLs receberão suas funções. Ex: Note abaixo a const 'usuario', ela recebe as funções do arquivo usuario.js/controller. Na prática funciona assim; se uma página terá requisições (ex: Página 'users' terá um form que insere usuários ou que os busca, então essa página precisa ter um arquivo que passa essas funções vindas de /api/.

//OBS: Você pode ter vários arquivos de rotas para diferentes páginas de rotas. Ex: Temos a tabela de usuários no nosso banco, essa tabela terá a página 'users' que já tem a sua rota configurada abaixo. Se você tiver outras tabelas no banco, tais como: categorias ou artigos, cada uma dessas pode ter seu própio arquivo de rotas como esse, ou podem ficar todas aqui. OBS: Se tiver muitas tabelas, o ideal é ter arquivos de rotas individuais.

const usuario = require('../api/usuario'); //Aqui estamos buscando as funções da 'controller/usuario.js' do endereço dela (../api/usuario).
console.log('O controller de usuario é:', usuario); // VEJA ISSO NO TERMINAL

const categoria = require('../api/categoria') //Aqui estamos buscando as funções da 'controller/categoria.js' do endereço dela (../api/categoria).

const artigos = require('../api/artigo') //Aqui estamos buscando as funções da 'controller/artigo.js' do endereço dela (../api/artigo).

const signing = require('../api/signing'); //Aqui estamos buscando as funções da 'controller/signing.js do endereço dela (../api/signig).

const dashboard = require('../api/dashboard'); //Aqui estamos buscando as funções da 'controller/dashboard.js' do endereço dela (../api/dasahboard).

const auth = require('../middlewares/auth'); //Aqui estamos buscando o middleware que verifica a autenticação, se o usuário possui um token válido.
const admin = require('../middlewares/admin'); //Aqui usamos os dados da última etapa 'const auth' para saber se esse usuário autenticado é um admin ou não, se for, acesso total, se não, parcial. É a proteção do backend.

module.exports = app => {
    //Aqui você executa os controllers passando o 'app' para dentro deles
    const userController = usuario(app);
    const catController = categoria(app);
    const artController = artigos(app);
    const signingController = signing(app);
    const dashboardController = dashboard(app);

    console.log('--- DEBUG DE CONTROLLERS ---');
    console.log('User Controller:', userController);
    console.log('Cat Controller:', catController);
    console.log('Art Controller:', artController);
    console.log('----------------------------');
    
    app.route('/users')
    .post(auth, admin, userController.salvar)
    .get(auth, admin, userController.buscar)
    //Na rota/link '/users' onde terá o form, se fizer um post, a função usada será 'salvar', se for um get, a função será 'buscar'. O 'auth' e 'admin' é a proteção de rota que fazemos, isso garante que para essa rota, somente admins possam ter acesso.

    app.route('/users/:id') //Essa rota usa ':id' porque as duas funções 'excluir' e 'editar' precisam do id.
    .delete(auth, admin, userController.excluir)
    .put(auth, admin, userController.editar)
    .get(auth, admin, userController.buscarPorId)

    app.route('/categories')
    .post(auth, admin, catController.salvar)
    .get(auth, catController.buscar)
    //Na rota/link '/categories' temos essas duas funções, uma salva categorias e outra busca a lista delas. Abaixo temos mais uma função da mesma rota, mas ela é diferente.

    app.route('/categories/:id')
    .put(auth, admin, catController.salvar) //Colocamos esse 'put' aqui por conveção.. mas já que a função salvar na controller de 'categorias' já salva e edita ao mesmo tempo, isso é opcional.
    .get(catController.buscarPorId)
    //Na rota/link '/categories' temos uma requisição que busca uma só categoria por 'id', mas como pegamos o 'id' dela pela 'url' precisamos criar aqui a rota com '/:id'.
    .delete(auth, admin, catController.excluir)
    //Na rota/link '/categories' temos uma requisição que exclui uma só categoria por 'id', mas como pegamos o 'id' dela pela 'url' precisamos criar aqui a rota com '/:id'.

    app.route('/articles/')
    .post(auth, admin, artController.salvar)
    .get(artController.buscar)
    //Na rota/link '/articles' temos essas duas funções, uma salva artigos e outra busca a lista delas. Abaixo temos mais uma função da mesma rota, mas ela é diferente.

    app.route('/articles/list')
    .get(artController.listar); //Essa rota é específica para buscarmos uma lista de artigos que mostre o nome do usuário e da categoria que esse artigo pertence. Ela também é responsável pela busca de artigos por todos os filtros 'centralização de filtros'.

    app.route('/articles/:id')
    .put(auth, admin, artController.salvar) //Por convenção estamos usando isso, pois na controller de artigos o salvar já sabe quando é edição ou criação.
    .get(artController.buscarPorId)
    //Na rota/link '/articles' temos uma requisição que busca um só artigo por 'id', mas como pegamos o 'id' dele pela 'url' precisamos criar aqui a rota com '/:id'.
    .delete(auth, admin, artController.excluir) 
    //Na rota/link '/articles' temos uma requisição que exclui um só artigo por 'id', mas como pegamos o 'id' dele pela 'url' precisamos criar aqui a rota com '/:id'.

    app.post('/login', signingController.signin); //Na rota/link '/login' temos uma requisição que verifica se o usuário está logado e devolve um token de acesso se for verdade.

    app.route('/dashboard')
    .get(auth,dashboardController.buscarDashboard); //Na rota/link '/dahsboard' temos uma requisição que busca a quantidade de 'usuários', 'artigos' e 'categorias'. Usamos 'auth' pois garante que só logados 'admin' ou não, podem ter acesso a ela.


} //Essa função será importada para o index.js. 