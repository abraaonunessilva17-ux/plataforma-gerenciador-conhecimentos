//É aqui que iniciaremos o express e que escutaremos as requisições do projeto. OBS: Aqui é um controller assim como visto nos projetos de MongoDB.
require('dotenv').config();

const express = require('express');
const app = express();

app.db = require('./config/db');

app.use(express.json()); //ESSA LINHA É A CHAVE! Sem ela, o req.body chega vazio no backend.

const cors = require('cors'); //Isso ativa o 'cors' que permite que a pasta 'frontend' se comunique com a pasta 'backend' do nosso projeto.

//Adicione isso logo após criar o app
app.use(cors());

require('./config/routes')(app); //Isso faz duas coisas, importa o arquivo de rotas 'config/routes' que possui uma função e passa para essa função como 'argumento' o app. Fazendo isso você passa as rotas para o servidor 'app'.

app.listen(4000, () => {
    console.log('Backend reiniciado...')
})

/*try {
    require('./config/routes')(app);
    console.log('Rotas carregadas com sucesso!'); // Log 2
} catch (e) {
    console.error('ERRO AO CARREGAR ROTAS:', e); // Log 3
}*/