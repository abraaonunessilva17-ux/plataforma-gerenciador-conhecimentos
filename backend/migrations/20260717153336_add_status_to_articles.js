//Esse arquivo de migration serve somente para adicionarmos na tabela 'artigos' o campo de status, que pode ser 'rascunho', 'publicado' e 'arquivado'.
exports.up = function(knex) {
    return knex.schema.table('articles', table => {
        table.string('status').defaultTo('Rascunho'); //Criamos na tabela 'artigos' uma nova coluna 'status', e o valor padrão dela é 'Rascunho', ou seja todo novo arquivo começa com esse status.
    });
};

exports.down = function(knex) {
    return knex.schema.table('articles', table => {
        table.dropColumn('status');
    });
};