//Esse arquivo é referente a criação da tabela 'categorias'.

exports.up = function(knex) {
    return knex.schema.createTable('categories', table => {
        table.increments('id').primary() //Cria uma coluna chamada id que aumenta automaticamente (1, 2, 3...) toda vez que uma nova categoria é cadastrada. Ela cria as 'Primary Key'.
        table.string('name').notNull() //Cria uma coluna de texto chamada name. notNull() significa que o campo é obrigatório. Se você tentar cadastrar uma categoria sem nome, o banco de dados vai recusar a operação e retornar um erro.
        table.integer('parent_id') //Cria uma coluna comum para armazenar números inteiros. Ela vai guardar o número do id da categoria 'pai'.
        .unsigned() //Isso é uma boa prática, se o seu id for unsigned. Isso garante que a coluna aceite somente valores positivos, o que é obrigatório no postgre.
        .references('id')
        .inTable('categories') //Diz ao banco qual é a tabela que o parent_id deve olhar. Nesse caso isso aponta para a própria tabela 'category'. 
        .onDelete('SET NULL'); //Isso evita deletar os filhos se o pai sumir. E nesse caso as categorias filhas se tornariam 'principais'. Isso trata das subcategorias.
    })
};

exports.down = function(knex) { //Essa é a função que desfaz a última.
    return knex.schema.dropTable('category');

}