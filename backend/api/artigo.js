//Nesse arquivo ficarão as funções referentes àos artigos. Ela é como se fosse a 'controller' que vimos nos projetos com mongoDB. Aqui ficam as funções essênciais de requisição.
const jwt = require('jsonwebtoken');

module.exports = app => {
  const statusPermitidos = [
    'Rascunho',
    'Publicado',
    'Arquivado'
]; //Criamos isso para alterar o status dos artigos.

const salvar = async (req, res) => {
  console.log("DADOS RECEBIDOS:", req.body);
    const artigo = {...req.body}; //Para pegar os dados do artigo pelo body da requisição.

     // ===== LÊ O TOKEN E PEGA O ID DO USUÁRIO =====
    const authHeader = req.headers.authorization;

    console.log("Authorization:", req.headers.authorization);

    if (!authHeader) {
        return res.status(401).send("Token não informado.");
    }

    const token = authHeader.replace("Bearer ", "");
    console.log("JWT_SECRET:", process.env.JWT_SECRET);
    console.log("TOKEN:", token);

try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("DECODED:", decoded);

    artigo.userId = decoded.id;

   } catch (erro) {
    console.log("ERRO DO JWT:");
    console.log(erro);

    if (erro.name === "TokenExpiredError") {
        return res.status(401).send("Sua sessão expirou. Faça login novamente.");
    }

    return res.status(401).send("Token inválido.");
   }
    // =============================================

    if(artigo.status && !statusPermitidos.includes(artigo.status)) { //Se o status não tiver o status do artigo.
    return res.status(400).send('Status inválido.');
    }

    if(req.params.id) artigo.id = req.params.id; //Validamos se o artigo possui 'id' se tiver é modo de edição, se não tiver é modo de criação.

    console.log(artigo.userId);

    if(!artigo.userId) return res.status(400).send('Usuário não encontrado. Faça um cadastro.'); //Se no artigo não tiver o id da tabela 'users'. Mostra o erro.

    if(!artigo.categoryId) return res.status(400).send('Categoria não encontrada.'); //Se no artigo não tiver o id da tabela 'categories'. Mostra o erro.

    try {
      if(artigo.id) {
          //Se artigo.id for 'true'. Ou seja, se o artigo já tiver sido criado no banco é modo 'edição'. LÓGICA DE ATUALIZAÇÃO.
          await app.db('articles')
          .update({name: artigo.name, description: artigo.description, imageUrl: artigo.imageUrl, content: artigo.content, user_id: artigo.userId, category_id: artigo.categoryId, status: artigo.status})
          .where({id: artigo.id})
          res.status(204).send('Artigo editado'); //Aqui dizemos que podemos editar os campos de 'name', 'description', 'imageUrl' e'content' somente se a categoria já tiver o 'id' específico criado.

      } 
      else {
      //Se artigo.id for 'false'. Ou seja, se o artigo não tiver sido criado no banco é modo 'criação'. LÓGICA DE CRIAÇÃO.

      /*const colunas = await app.db('articles').columnInfo();
      console.log("COLUNAS QUE O BANCO RECONHECE:", Object.keys(colunas));*/

      await app.db('articles')
      .insert({name: artigo.name, description: artigo.description, imageUrl: artigo.imageUrl, content: artigo.content, user_id: artigo.userId, category_id: artigo.categoryId, status: artigo.status || 'Rascunho' })
      res.status(200).send('Artigo Criado');
      //Se não tiver o 'id' então criamos o artigo.
      }
    }
    catch(erro) {
       res.status(500).send(erro);
    }
}

const listar = async (req, res) => { //Essa busca mostrará a lista de artigos junto com o nome do usuário e da categoria que ele pertence. Mostrará também os filtros com a paginação.
  try{
    //PAGINAÇÃO.
    const page = Number(req.query.page) || 1; //Isso pega a página atual pela url. E transforma o valor em tipo 'Number'.
    const limit = Number(req.query.limit) || 10; //Isso serve para pegar a quantidade de 'artigos' por página (pegamos isso da url também). Pegamos isso e passamos para tipo 'Number'.

    const offset = (page - 1) * limit; //offset representa quantos registros vamos pular para a próxima página. E essa é a fórmula para saber quantos artigos teremos por página. 

    //FILTROS.
    const texto = req.query.texto; //Usamos o 'query' para pegar da URL o 'texto' que será buscado em artigos. OBS: Tanto 'query' quanto 'params' são usados para buscas em 'url', mas o 'query' é para filtros. 
    const categoriaId = req.query.categoriaId; //Aqui pegamos o categoriaId pela URL.
    const status = req.query.status; //Aqui pegamos os status pela URL. 

    //CONSULTA BASE: Aqui dizemos quais campos queremos que sejam retornados na busca. Pudemos buscar campos de 'categorias' e de 'articles' devido ao 'JOIN' que será feito abaixo.
    const query = app.db('articles').select('articles.id', 'articles.name', 'articles.description', 'articles.createdAt', 'articles.status', 'categories.name as categoryName', 'users.name as authorName')
    .innerJoin('categories', 'articles.category_id', 'categories.id')
    .innerJoin('users', 'articles.user_id', 'users.id') //Aqui no 1° InnerJoin juntamos 'categories' ao 'artigo' quando o 'id da categoria que está artigos' for igual ao 'id da categoria'. E no 2° Join juntamos 'users' ao 'artigo' quando o 'id de usuários que está em artigos' for igual ao 'id de usuários'.

    //FILTRO POR TEXTO.
    if(texto) { //Condição que diz, só faça isso se o usuário tiver digitado alguma coisa.
      query.where(function () { //query.where(function () quer dizer -- Adicione uma condição WHERE à consulta.)
        this.where('articles.name', 'like', `%${texto}%`)
        .orWhere('articles.description', 'ilike', `%${texto}%`)
        .orWhere('articles.content', 'ilike', `%${texto}%`);
      })
      //O 1° 'this' quer dizer: Procure o texto digitado (%${texto}%) dentro do nome do artigo (articles.name).
      //O 1° 'orWhere' quer dizer: Ou procure o texto (%${texto}%) na descrição (articles.description).
      //O 2° 'orWhere' quer dizer: Ou procure o texto (%${texto}%) no conteúdo (articles.content).
    }
    
    //FILTRO POR CATEGORIA.
    if(categoriaId) { //Condição que só é ativada se a busca/filtro de categorias for ativada.
       query.where('articles.category_id', categoriaId); //Isso quer dizer, se escolhermos uma categoria no filtro, essa categoria passa a integrar junto com o filtro aterior de busca por texto.
    }

    //FILTRO POR STATUS.
    if(status) { //Condição que só é ativada se a busca/filtro de status for ativada.
      query.where('articles.status', status); //Isso quer dizer, se escolhermos um status no filtro, esse status passa a integrar junto com os filtos anteriores de texto e categorias.
    }

    //TOTAL DE ARTIGOS FILTRADOS
    const resultado = await query.clone().clearSelect().clearOrder().count('articles.id as total').first(); //Isso diz: pegue uma cópia da consulta com os filtros atuais (clone()), retire os campos selecionados (clearSelect()) e a ordenação (clearOrder()), conte quantos artigos sobraram (count('..')) e me entregue o primeiro resultado dessa contagem (first()).

    const total = Number(resultado.total); //Isso  calcula a quantidade total de artigos que sobram na consulta depois dos filtros. E passamos para tipo 'Number'.

    const totalPaginas = Math.ceil(total / limit); //Isso mostra quantas páginas são necessárias para mostrar a quantidade de artigos que sobram após os filtros.

    //BUSCA OS ARTIGOS DA PÁGINA ATUAL.
    const artigos = await query.orderBy('articles.id').limit(limit).offset(offset); //É essa que busca os artigos que serão exibidos. Eles são organizados por id, o limite de quantidade de artigos serão pegos (limit) por pg, e a quantidade de artigos serão pulados por página (offset). OBS: O offset é dinâmico e o valor de artigos que ele pula de página em página se acumula, se na pg 2 tinha 2 artigos, e na pg 1 tinha 2, ao pular para a pg 3 terão sido pulados 4 artigos.

    res.json({
      artigos,
      paginaAtual: page,
      limite: limit,
      total,
      totalPaginas
    }); //É enviado para o front um json mais completo com a qtd de artigos, qual é page atual, qual o limite artigos por página, o total de artigos geral e total de páginas.

  } catch(erro) {
    console.log("ERRO:", erro);
    res.status(500).send(erro);
  }
} //Para essa função criaremos uma rota diferente no arquivo 'routes'. Separaremos essa rota para isso: app.route('/articles/list').get(app.api.artigo.listar);

const buscar = async (req, res) => {
  try{
    const TodosOsArtigos = await app.db('articles')
    .select('id', 'name', 'description', 'imageUrl', 'content')
    .orderBy('id');
    //Aqui buscamos todos os artigos. Usamos '.orderBy('id')' para que o select devolva uma lista mais organizada (da mais antiga para a mais nova).
    res.json(TodosOsArtigos); //Aqui retornamos em json todos os arquivos para o front-end.
  } catch(erro) {
    res.status(500).send(erro)
  }
}

const buscarPorId = async (req, res) => {
    const id = req.params.id; //Pega o id dos artigos via url.

    try {
        const artigoPorId = await app.db('articles')
        .select('id','name', 'description', 'imageUrl', 'content', 'category_id as categoryId', 'user_id' ,'createdAt', 'status')
        .where({id: id})
        .first(); //Aqui no banco 'articles' selecionamos todos os atributos, com o 'where' dizemos que o resultado buscado será na coluna 'id', se o valor dela for o mesmo 'id' que pegamos do 'req.params.id', nesse caso será mostrado somente esse artigo. 

        if(!artigoPorId) //Se não tiver o id do artigo selecionado..
         res.status(404).send('artigo não encontrado.'); 

         res.json(artigoPorId); //Se tiver o 'id' do artigo, ele é mandando em JSON para o front.
         
    } catch(erro) {
       res.status(400).send(erro);
    }
}

const excluir = async (req, res) => {
    const id = req.params.id; //Pega o id dos artigos via url.

    try {
      const artigo = await app.db('articles')
      .where({id: id}).del(); //Estamos indo até a tabela artigos e apagando esse artigo atual! Note o {id: id}, isso quer dizer que excluímos o artigo que possui o id atual, ou seja, ele mesmo.

      res.status(200).send('Artigo excluído.');
    }
    catch(erro) {
       res.status(400).send(erro);
       console.log(erro.message)
    }
}
    return {salvar, listar, buscar, buscarPorId, excluir}
}

