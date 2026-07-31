//Esse arquivo é um facilitador de requisiçõs, pois como faremos várias chamadas ao servidor backend (buscar artigos, salvar artigos, deletar artigos), em vez axios.get('http://localhost:4000/...') em cada arquivo, a gente cria esse 'services/api.ts'.

import axios from 'axios';

export const api = axios.create({
    baseURL: 'http://localhost:4000' 
});

//Antes de cada requisição, adiciona o token ao cabeçalho Authorization.
api.interceptors.request.use((config) => { //Isso é para pegar o token do usuário e mandar para o cabeçalho Authorization, pois é por meio disso que o back verá se o 'user' tem token e se é admin ou não.

    const token = localStorage.getItem('token');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});