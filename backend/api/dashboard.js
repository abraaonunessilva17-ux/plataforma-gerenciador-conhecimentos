//Esse arquivo será responsável por fazer as buscas/requisições GET para buscar os dados do Dashboard.
//Nesse caso, iremos buscar a quantidade de usuários, artigos e categorias cadastrados no banco.

module.exports = app => {

    //Abaixo criaremos uma só função 'buscarDashboard' que buscar tanto os usuários, os artigos e as categorias. 
    const buscarDashboard = async (req, res) => {
        try {

            //Conta quantos usuários existem.
            const usuarios = await app.db('users').count('id as quantidade'); //o 'as quantidade' é o nome que chamaremos o resultado. Ex: [{ "quantidade" : 15 }]. 

            //Conta quantos artigos existem.
            const artigos = await app.db('articles').count('id as quantidade');

            //Conta quantas categorias existem.
            const categorias = await app.db('categories').count('id as quantidade');

            //Retorna todas as informações em uma única resposta para o frontend.
            res.json({
                usuarios: Number(usuarios[0].quantidade),
                artigos: Number(artigos[0].quantidade),
                categorias: Number(categorias[0].quantidade)
            }); //Os dados da quantidade de cada tabela chega em 'array', ex: { ["quantidade" : 15] }, para passar esses valores para 'number' pois vem em 'json de strings', usamos o 'Number'. Já o '[0]' em cada tabela quer dizer que sempre chegará só um dado. Ex: A busca do total de artigos é [{} "quantidade" : 5 }]. 

        } catch (erro) {
            res.status(500).send(erro);
        }
    }

    return { buscarDashboard };

}