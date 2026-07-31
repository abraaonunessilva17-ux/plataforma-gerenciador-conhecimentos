//Nesse arquivo ficarão as funções referentes às categorias. Ela é como se fosse a 'controller' que vimos nos projetos com mongoDB. Aqui ficam as funções essênciais de requisição.

module.exports = app => {
const salvar = async (req, res) => {

    const dados = {...req.body} //Para pegar os dados das categorias pelo body da requisição.

    //Se o parent_id vier vazio, convertemos para null.
   if(dados.parent_id === '') {
    dados.parent_id = null;
   }

   if(dados.parentId === '') {
    dados.parentId = null;
   }

    if(req.params.id) dados.id = req.params.id // Se veio id na rota, é edição.
    
    if(!dados.name?.trim()) //Se não tiver a variável nome..
        return res.status(400).send('Insira um nome pra categoria.') //Mostra essa mensagem de erro

    try {
        if(dados.id) { //Se dados.id for 'true'. Ou seja, se a categoria já tiver sido criada no banco é modo 'edição'. LÓGICA DE ATUALIZAÇÃO.
            await app.db('categories')
            .update({name: dados.name, parent_id: dados.parentId ?? dados.parent_id})
            .where({id: dados.id}) 
            res.status(204).send("Categoria alterada.") //Aqui dizemos que podemos editar os campos de 'nome' e 'id' somente se a categoria já tiver o 'id' específico criado.
        }
        else { //LÓGICA DE INSERÇÃO.
            await app.db('categories').insert({name: dados.name, parent_id: dados.parentId ?? dados.parent_id})
            res.status(200).send("Categoria criada."); //Se não tiver o 'id' então criamos a categoria.
        }

    } 
    catch(erro) {
        res.status(500).send(erro);
    }
}

const editar = async (req, res) => {
    try {
        const categoria = {
            id: req.params.id || req.body.id,
            name: req.body.name,
            parent_id: req.body.parent_id
        } //Para pegar os dados da categoria que vem pelo body da requisição. Por uma questão de segurança passamos aqui somente os campos que usaremos na validação.

        if(!categoria.name?.trim()) { //Verificamos se a categoria posui um nome.
            return res.status(400).send("Insira um nome para a categoria."); 
        }

        if(categoria.id && Number(categoria.id) === Number(categoria.parent_id)) { //Se a categoria atual for igual à sua própria categoria filha. Ou seja, a categoria atual não pode ter como filho, ela mesma.
            return res.status(400).send("Uma categoria não pode ser pai dela mesma.");
        }

        const categoriaPai = await app.db('categories').where({id: categoria.parent_id}).first(); //Procura a categoria 'pai' da categoria 'atual'. Isso é feito comparando se o 'id' da categoria atual é encontrada na categoria pai. 

        if(categoria.parent_id && !categoriaPai) { //Se a categoria pai da categoria atual não for achada na busca de categoria pai.
            return res.status(400).send("Categoria pai não encontrada.");
        }

        const categoriaExistente = await app.db('categories').where({id: categoria.id}).first(); //Aqui verificamos se a categoria atual existe no banco. Fazemos isso comparando o 'id' atual com o 'id' que está na tabela do banco.

        if(!categoriaExistente) { //Se a categoria atual não for encontrada no banco.
            return res.status(404).send("Categoria não encontrada.")
        }
           
        const atualizado = await app.db('categories').where({id: categoria.id}).update({name: categoria.name, parent_id: categoria.parent_id ?? null}); //Aqui editamos os campos que queremos.

        if(!atualizado) {
            return res.status(400).send("Não foi possível atualizar a categoria.");
        }

        return res.status(200).send("Categoria atualizada"); 
    } 
    catch(erro) {
        res.status(500).send(erro);
    }
}

const buscar = async (req, res) => {
    try {
      const categories = await app.db('categories')
      .select('id','name', 'parent_id')
      .orderBy('id') //Usamos '.orderBy('id')' para que o select devolva uma lista mais organizada (da mais antiga para a mais nova).

      res.json(categories); //Aqui estamos retornando os dados das categorias no formato JSON para o front-end.
    }
    catch(erro) { 
      res.status(500).send(erro);
    }
}

const buscarPorId = async (req, res) => {
    const id = req.params.id; //Pega o 'id' da categoria via 'url'.

    try {
        const category = await app.db('categories')
        .select('id', 'name', 'parent_id')
        .where({id: id})
        .first()

        if(!category) //Se não tiver o 'id' da categoria espeficada..
            return res.status(404).send('Categoria não encontrada.');

        res.json(category); //Se tiver o 'id' da categoria ele é mandando em JSON para o front.
    }
    catch(erro) {
        res.status(500).send(erro);

    }
} //OBS: Para esse buscarPorId funcionar, a sua rota no arquivo 'routes.js' precisa estar configurada assim: app.route('/categories/:id').get(app.api.categoria.buscarPorId)

//O :id no caminho avisa ao Express que aquele trecho da URL é uma variável que deve ser capturada pelo req.params.id.

const excluir = async (req, res) => {
  const id = req.params.id; //Pega o id da categoria via url.

  try {
    const artigo = await app.db('articles').where({category_id: id}); //Fomos até a tabela 'articles' na coluna 'CategoryId' e validamos, nessa coluna possui o mesmo id da categoria 'atual' que é a const 'id'?
    if(artigo.length > 0) return res.status(400).send('A categoria não está vazia.') //Validamos assim: Se tiver artigos dentro da categoria atual, mostre a mensagem de erro.

    const subcategorias = await app.db('categories').where({parent_id: id}); //Fomos até a tabela 'categories' na coluna 'parent_id' e validamos, nessa coluna possui o mesmo id da categoria 'atual' que também e a categoria pai?
    if(subcategorias.length > 0) return res.status(400).send('Impossível excluir: Existem subcategorias vinculadas a esta.');
    
    const categoriasExcluidas = await app.db('categories').where({id: id}).del(); //Aqui na tabela 'categories' e na coluna 'id' estamos apagando a categoria atual que tem o mesmo valor 'id'. 

    if(!categoriasExcluidas) return res.status(404).send('Categoria já tinha sido excluída.'); //Validação extra para casos especiais: Ex 2 admins estão logados e vão excluir a mesma tabela, se o admin 1 o fizer primeiro, quando o segundo o fizer será notificado que a categoria já foi apagada.

    res.status(200).send('Categoria removida'); //Aqui cofirmamos que a categoria foi removida.
  }
  catch(erro) {
    res.status(500).send(erro); //Se der qualquer no banco de dados durante o processo.
    console.log(erro)
  } 
  //OBS: Para esse excluir funcionar, a sua rota no arquivo 'routes.js' precisa estar configurada assim: app.route('/categories/:id').get(app.api.categoria.excluir)
}
   return {salvar, buscar, buscarPorId, excluir}
}
