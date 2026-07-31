//Esse arquivo serve para algumas funções referentes ao banco de dados, entre elas temos a capacidade de 'criar tabelas' no PostgreSQL de forma dinâmica por aqui mesmo. Ela oferece otras vantagens como um 'histórico' de suas mudanças, e também a chance de restaurar uma versão antiga de como sua tabela estava.

//OBS: Lembra de quando criávamos tabelas no MySQL? Aqui é a mesma coisa, só que dinâmicamente e usando o PostgreSQL.
//OBS: Para criar novas tabelas do PostgreSQL SEMPRE crie um novo arquivo tipo esse! Sempre deve ser um arquivo por tabela.

exports.up = function(knex) {
  return knex.schema.createTable('users', table => {
    table.increments('id').primary() //Cria uma coluna chamada id que aumenta automaticamente (1, 2, 3...) toda vez que um novo usuário é cadastrado. Ela cria as 'Primary Key'.
    table.string('name').notNull() //Cria uma coluna de texto chamada name. notNull() significa que o campo é obrigatório. Se você tentar cadastrar um usuário sem nome, o banco de dados vai recusar a operação e retornar um erro.
    table.string('email').notNull().unique() //Cria uma coluna de texto para o e-mail. Também é obrigatório. unique() garante que não existam dois e-mails iguais no banco. Se você tentar cadastrar alguém com um e-mail que já existe, o banco bloqueia e evita duplicidade.
    table.string('password').notNull() //Cria uma coluna de texto para a senha. notNUll() > A senha também é obrigatória.
    table.boolean('admin').notNull().defaultTo(false) //Para saber se um usuário cadastrado é admin ou não. Se você não disser que o usuário é administrador no momento do cadastro, o banco assume automaticamente (defaultTo) que ele é false (um usuário comum).
  })
};

exports.down = function(knex) { //Essa é a função que desfaz a última ação.
  return knex.schema.dropTable('users')
};