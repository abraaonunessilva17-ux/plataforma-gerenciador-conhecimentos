'use client'
import {useState, useEffect} from 'react';
import {api} from '../../../services/api'; //Importamos o módulo 'api' que encapsula o Axios. Ele centraliza a conexão com o servidor na porta 4000, permitindo que  façamos chamadas para a API sem precisar repetir o endereço base em cada página.
import { useRouter } from 'next/navigation'; //Para manda o usuário para login se não estiver logado, isso barra a entrada de usuário deslogado em 'dashboard'.
import {
  BarChart, Bar,  Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

type Dashboard = {
    usuarios: number;
    artigos: number;
    categorias: number
} //Criamos com typescript os tipos dos dados que vem do banco, pois ele vem no formato de objeto. 

type Artigo = {
    id: number,
    name: string,
    description: string,
    imageUrl: string
}

type Categoria = {
    id: number,
    name: string,
    parent_id: number | null;
}

export default function Dasboard() {
    const [dashboardDados, setDashboardDados] = useState<Dashboard | null>(null); //Estado que guarda a lista da quantidade de usuários, artigos e categorias que vem do arquivo 'api/dashboard.js'. 
    const [erro, setErro] = useState(''); //Para guardar o erro do useEffect caso ocorra.
    const router = useRouter();
    const dadosGrafico = dashboardDados ? [
        {nome: 'Usuarios', quantidade: dashboardDados.usuarios},
        {nome: 'Artigos', quantidade: dashboardDados.artigos},
        {nome: 'Categorias', quantidade: dashboardDados.categorias},
    ] : [];

    useEffect(() => {
        const token = localStorage.getItem('token'); //Pega o token do localStorage.

       if (!token) { //Se tiver token, libera a página, se não, manda para a pagina de login.
        router.push('/pgs-autenticar/login');
        return;
       }

        const buscarDashboard = async () => {
            try {
               const resposta = await api.get('/dashboard');
               console.log(resposta);

               setDashboardDados(resposta.data)
            } catch(erro: any) {
                if(erro.response?.status === 401){
                localStorage.removeItem('token');
                localStorage.removeItem('user');

                router.push('/pgs-autenticar/login');
                return
            }
              setErro(erro.message);
            }
        }

        buscarDashboard(); //Isso ativa a função que busca assim que a tela de 'dahsboard' for iniciada.
    }, [router]); 

    return(
        <div className="flex flex-col py-10 px-10 gap-11">
            <div className="flex flex-col items-center">
               <h1 className="text-2xl">Bem vindo ao Painel do Site</h1>
               <p className="mt-4 text-center">Confira abaixo algumas informações sobre o nosso gerenciador de conhecimentos.</p>
            </div>

            
            <div className="flex flex-col md:flex-row gap-5 md:gap-15 items-center justify-center"> {/*Conjunto das divs de cards.*/}

                <div className="w-40 bg-green-500 rounded-lg px-3 py-3 border-4 border-green-800"> {/*Card de usuários.*/}
                   <p><span className="font-bold">Usuários: </span>{dashboardDados?.usuarios}</p>
                </div>

                <div className="w-40 bg-orange-400 rounded-lg px-3 py-3 border-4 border-orange-800"> {/*Card de artigos.*/}
                   <p><span className="font-bold">Artigos: </span>{dashboardDados?.artigos}</p>
                </div>

                <div className="w-40 bg-blue-400 rounded-lg px-3 py-3 border-4 border-blue-800"> {/*Card de categorias.*/}
                    <p><span className="font-bold">Categorias: </span> {dashboardDados?.categorias}</p>
                </div>
            </div>

            <div className="w-full max-w-3xl mx-auto bg-white rounded-lg shadow p-5">
                 <h2 className="text-xl font-bold mb-5 text-center">Dados do sistema</h2>

                 <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={dadosGrafico}>
                       <CartesianGrid strokeDasharray="3 3"/>
                       <XAxis dataKey="nome" />
                       <YAxis allowDecimals={false} />
                       <Tooltip />

                       <Bar dataKey="quantidade">
                        <Cell fill="#22c55e" />
                        <Cell fill="#f97316" />
                        <Cell fill="#3b82f6" />
                       </Bar>
                    </BarChart>

                 </ResponsiveContainer>

            </div>

        </div>
    )
}

//Essa função vai para a página de usuarios:
{/*
const buscarUsuarios = async () => {
            try {
              const resposta = await api.get('/users');

              setUsers(resposta.data)
            } 
            catch(erro: any) {
              setErro(erro.message)
            }
}
*/}