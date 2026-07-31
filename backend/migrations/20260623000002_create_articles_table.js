//Esse arquivo é referente a criação da tabela 'artigos'.

exports.up = function(knex) {
    return knex.schema.createTable('articles', table => {
        table.increments('id').primary() //Cria uma coluna chamada id que aumenta automaticamente (1, 2, 3...) toda vez que um novo artigo é cadastrado. Ela cria as 'Primary Key'.
        table.string('name').notNull() //Cria uma coluna de texto chamada name. notNull() significa que o campo é obrigatório. Se você tentar cadastrar um artigo sem nome, o banco de dados vai recusar a operação e retornar um erro.
        table.string('description').notNull() //Cria uma coluna de texto, e o campo é obrigatório. Esse campo é para um resumo do conteúdo antes de alguém clicar.
        table.string('imageUrl') //Cria um campo para o link da imagem de capa do artigo. 
        table.text('content').notNull() //Cria o campo responsável pelo corpo do texto. Usamos 'text' em vez de 'string' porque artigos podem ser muito longos.

        table.integer('userID') //Essa é a coluna que rece a FK de Usuários.
        .unsigned()
        .notNull() //Garante que o campo não receba valores nulos. Pois esse campo é vinculado à tabela 'usuários' que possui um id.
        .references('id')
        .inTable('users') //Diz ao banco qual é a tabela que essa coluna deve olhar. Nesse caso isso aponta para tabela 'article'.
        .onDelete('CASCADE'); //Se o usuário dono do registro for deletado da tabela 'users', o Postgres apaga automaticamente todos os registros vinculados a ele.

        table.integer('categoryId') //Essa é a coluna que recebe a FK de artigos.
        .unsigned()
        .notNull()
        .references('id')
        .inTable('categories')
        .onDelete('RESTRICT') //Se você decidir excluir uma categoria, o banco não fará isso enquanto tiver artigos na categoria.

        table.timestamp('createdAt').defaultTo(knex.fn.now()); //Criamos isso para que o banco grave a data em que o artigo foi criado. Usaremos isso no front.

    })
};

exports.down = function(kenx) { //Essa é a função que desfaz a última.
    return knex.schema.dropTable('article');

}