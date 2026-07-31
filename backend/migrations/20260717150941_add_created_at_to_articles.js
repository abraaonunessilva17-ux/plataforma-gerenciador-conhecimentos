//Criamos essa nova migration somente para adicionar na tabela de artigos um campo 'createdAt' que mostrará a data em que os artigos foram criados. Tivemos que fazer desse jeito pois não foi possível de outra forma.
exports.up = function(knex) {
    return knex.schema.table('articles', table => {
        table.timestamp('createdAt').defaultTo(knex.fn.now());
    });
};

exports.down = function(knex) {
    return knex.schema.table('articles', table => {
        table.dropColumn('createdAt');
    });
};