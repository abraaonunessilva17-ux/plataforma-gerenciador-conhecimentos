//Essa será a pagina de visualização do artigo.
'use client'
import {useState, useEffect} from 'react';
import {api} from '../../../../services/api'; 
//Importamos o módulo 'api' que encapsula o Axios. Ele centraliza a conexão com o servidor na porta 4000, permitindo que  façamos chamadas para a API sem precisar repetir o endereço base em cada página.
import { useParams } from "next/navigation";
import { Calendar, Folder,  ArrowLeft, Pencil } from 'lucide-react';
import Link from 'next/link'; //Importamos o Link do Next.js para podermos criar o link que manda para a página de edição ou para a 'artigos', caso o usuário clique nesses botões.

type Artigo = {
   id: number,
   name: string,
   description: string,
   imageUrl?: string,
   content: string,
   user_id: number,
   categoryId: number,
   createdAt?: string //Isso nos mostrará a data e horário que os artigos foram criados.

} //Tipamos 'Artigo' pois os dados que buscaremos do banco precisam ter esses tipos.

type Category = {
   id: number,
   name: string,
   parent_id: number
} //Tipamos os campos de categorias, isso será usado para buscarmos a categoria atual do banco.

type User = { 
    id: number,
    name: string,
} //Tipamos os campos de usuário, isso será usado para buscarmos o usuário atual.

type UsuarioBusca = {
    id: number;
    name: string;
    email: string;
    admin: boolean;
} //Criamos um outro tipo para o usuário pois iremos conceder permissão total somente para 'admins', quem não for terá acesso reduzido.

export default function VisualizarArtigo() {
    const [artigos, setArtigos] = useState<Artigo | null>(null); //Estado que guarda a 2° lista de artigos.
    const [erro, setErro] = useState(''); //Estado que guarda a mensagem de erro da requisição.
    const [categoria, setCategoria] = useState<Category | null>(null); //Estado que busca a lista de categorias.
    const [autor, setAutor] = useState<User | null>(null);
    const [user, setUser] = useState<UsuarioBusca | null>(null); //Criamos esse estado que será usado na condição de acesso do usuário, se for admin tem acesso total, se não, acesso limitado.

    const params = useParams(); 
    const id = params.id; //Criamos isso para pegar o 'id' do artigo do link. Será usado na handleSubmit.

    useEffect(() => {
        const buscarArtigo = async () => {
            try {
                const response = await api.get(`/articles/${id}`);

                console.log(response.data);

                setArtigos(response.data);
                console.log(artigos);

            } catch(erro: any) {
                console.log(erro.message);
                setErro(erro.message);
            }
        }

        if(id) {
        buscarArtigo(); //Ativamos a busca de artigos.
        }
    }, [id]);

    useEffect(() => {//Esse é apenas para buscara categoria específica do artigo atual. 
         if (!artigos) return; //Se artigo for true. Se ele existir.

        const buscarCategorias = async() => {
            try {
              const resposta = await api.get(`/categories/${artigos.categoryId}`); //Buscamos a categoria do artigo no banco.

              setCategoria(resposta.data); //Inserimos a mesma no estado.
            } 
            catch(erro: any) {
               setErro(erro.message);
            }
        } 
        buscarCategorias(); //Ativamos a função de busca.
        
    },[artigos]) //A dependência agora é o estado 'artigos'.

    useEffect(() => {//Esse é apenas para buscara categoria específica do artigo atual. 
         if (!artigos) return; //Se artigo for true. Se ele existir.

        const buscarAutor = async() => {
            console.log("Artigo:", artigos);
            console.log("userID:", artigos?.user_id);
            try {
              const resposta = await api.get(`/users/${artigos.user_id}`); //Buscamos o usuário autor do artigo no banco.
              console.log(resposta.data)

              setAutor(resposta.data); //Inserimos a mesma no estado.
            } 
            catch(erro: any) {
               setErro(erro.message);
            }
        } 
        buscarAutor(); //Ativamos a função de busca.
        
    },[artigos]) //A dependência agora é o estado 'artigos'.

    useEffect(() => { //Isso busca o usuário logado, será usado na permissão abaixo.
    const usuario = localStorage.getItem("user"); //Pegamos o usuário do 'localStorage'.

    console.log("USUÁRIO LOCALSTORAGE:", usuario);

    if (usuario) { //Se usuário for true, se existir..
        setUser(JSON.parse(usuario)); //Adicionamos esse usuário ao estado 'user'.
    }
    }, []);


    return(
        <div className="min-h-screen w-full flex flex-col items-center bg-white overflow-auto pt-10 pb-15 px-10">
            {/*Render dos botões de voltar para artigos e editar.*/}
            <div className="flex justify-between items-center w-full pb-7 gap-2">
                
                   <Link href={`/pgs-dashboard/articles/`} className="flex items-center justify-center gap-3 border-3 border-[#2f4df7] rounded-lg px-3 py-2 font-bold text-sm md:text-xl cursor-pointer hover:transition-transform duration-200 ease-in-out hover:translate-y-1 w-70">
                     <ArrowLeft size={20} />
                    Ver Artigos
                    </Link>
                    
                    {user?.admin && (
                        <>
                         <Link href={`/pgs-dashboard/articles/${id}/edit`} className="flex items-center justify-center gap-3 border-3 border-[#2f4df7] rounded-lg px-3 py-2 font-bold text-sm md:text-xl cursor-pointer hover:transition-transform duration-200 ease-in-out hover:translate-y-1 w-70">
                     <Pencil size={20} />
                    Editar Artigo
                    </Link>
                    </>
                    )}
            </div>
            {artigos? (
                <div>
                    <h2 className="text-5xl pb-3">{artigos.name}</h2>
                    <p className="pb-3">{artigos.description}</p>
                    <div className="flex items-baseline pb-15 gap-4">
                        <div className="flex gap-1"> 
                           <Calendar size={20} />
                           <p className="text-[#2f4df7] font-bold">{artigos.createdAt ? new Date(artigos.createdAt).toLocaleString('pt-BR') : '-'}</p>
                        </div>

                        <div className="flex gap-1">
                            <Folder size={20} />
                           <p className="text-[#2f4df7]  font-bold bg-blue-100 px-1 rounded-sm">{categoria?.name}</p>
                        </div>
                    </div>

                   <div className="prose prose-lg max-w-none artigo pb-10" dangerouslySetInnerHTML={{ __html: artigos.content }} />
                   <p className="font-bold text-2xl">Escrito por: <span className="text-bold text-[#2f4df7] text-2xl">{autor?.name}</span></p>
                </div>
                
            ) : (<p>Carregando ou nenhum artigo selecionado...</p>)}
            
        </div>
    )
}