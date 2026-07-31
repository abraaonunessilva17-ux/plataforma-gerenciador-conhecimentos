//Aqui será a página dos artigos.
'use client';
import {useState, useEffect} from 'react'; 
import { useRouter } from 'next/navigation';
import {api} from '../../../services/api'; //Importamos o módulo 'api' que encapsula o Axios. Ele centraliza a conexão com o servidor na porta 4000, permitindo que  façamos chamadas para a API sem precisar repetir o endereço base em cada página.
import Link from 'next/link'; //Importamos o Link do Next.js para podermos criar o link que manda para a página de login, caso o usuário já tenha uma conta.
import { Trash2, Pencil, Search, Eye } from 'lucide-react';
import Table from '../../../components/Table';
import Modal from '../../../components/Modal';
import Button from '../../../components/Button';

type Artigo = {
   id: number,
   name: string,
   description: string,
   imageUrl?: string,
   content: string,
   userID: number,
   categoryId: number,
   createdAt?: string //Isso nos mostrará a data e horário que os artigos foram criados.

} //Tipamos 'Artigo' pois os dados que buscaremos do banco precisam ter esses tipos.

type ArtigoFormData = {
   name: string,
   description: string,
   imageUrl?: string
   content: string,
   categoryId: number
} //Tipamos aqui para ser usado no FormData!

type ArtigoLista = {
    id: number,
    name: string,
    description: string,
    createdAt?: string,
    categoryName: string,
    authorName: string,
    status: string
} //Criamos esse segundo tipo para artigos, isso porque criamos na API 'artigos' uma segunda busca, na qual será retornada junto com os artigos, o nome do usuário e da categoria relacionada a ele.

type Category = {
   id: number,
   name: string,
   parent_id: number
} //Tipamos os campos de categorias, isso será usado para buscarmos a lista de categorias do banco.

type User = {
    id: number;
    name: string;
    email: string;
    admin: boolean;
} //Criamos um tipo para o usuário pois iremos conceder permissão total somente para 'admins', quem não for terá acesso reduzido.


export default function Articles() {
    const [artigos, setArtigos] = useState<ArtigoLista[]>([]); //Estado que guarda a 2° lista de artigos.
    const [paginaAtual, setPaginaAtual] = useState(1); //Criamos esse estado para guardar o valor da página atual que usaremos na paginação. O valor inicial é o da pg 1.
    const [totalPaginas, setTotalPaginas] = useState(1); //Estado que guarda o total de páginas que é calculado no back de acordo com a quantidade de artigos.
    const [user, setUser] = useState<User | null>(null); //Criamos esse estado que será usado na condição de acesso do usuário, se for admin tem acesso total, se não, acesso limitado.
    const [erro, setErro] = useState(''); //Para a mensagem de erro da busca por artigos.
    const [sucesso, setSucesso] = useState(""); //Estado que informa o sucesso de excluir e de editar.
    const [artigoApagando, setArtigoApagando] = useState<ArtigoLista | null>(null); //Estado que abre o popup de confirmação de exclusão de artigo.
    const [textoBusca, setTextoBusca] = useState(''); //Estado que guarda o texto digitado no input.
    const [categorias, setCategorias] = useState<Category[]>([]); //Estado que busca a lista de categorias.
    const [categoriaSelecionada, setCategoriaSelecionada] = useState(''); //Estado usado no <select>, ele guarda somente a categoria selecionada.
    const [statusSelecionado, setStatusSelecionado] = useState(''); //Estado usado no 2° <select>, ele guarda somente o status selecionado.

    const router = useRouter(); //Para ativarmos o link do botão 'Adicionar Artigo'.

    const buscarArtigos = async (pagina = 1, texto = textoBusca, categoriaId = categoriaSelecionada,status = statusSelecionado) => {
        
        try {
            const resposta = await api.get(`/articles/list?page=${pagina}&limit=&texto=${texto}&categoriaId=${categoriaId}&status=${status}`); //Passamos na rota de forma dinâmica a 'página atual', assim como o limite de artigos que queremos que a página tenha (2), esse limte é opcional, no back definimos que se n tiver limite definido, então o limite é 10. Somado a isso passamos também dinamicamente os 'estados' correspondetes aos 'filtros sincronizados'.

            setArtigos(resposta.data.artigos); //Passamos os dados da lista de artigos para o estado de artigos.
            setPaginaAtual(resposta.data.paginaAtual); //Passamos a página atual para o estado de página atual.
            setTotalPaginas(resposta.data.totalPaginas); //Passamos o total de páginas para o seu estado.

        } catch(erro: any) {
            setErro(erro.message);
        }
    }

    useEffect(() => {
       buscarArtigos(); //Ativamos a busca de artigos.
},[]);

    useEffect(() => { //Esse é para fazer a mensagem de 'excluído' ou 'editado' com sucesso sumir sozinho após alguns segundos.
    if (!sucesso) return;
    const timer = setTimeout(() => {
        setSucesso("");
    }, 3000);
    return () => clearTimeout(timer);
    }, [sucesso]);

    useEffect(() => {//Esse é apenas para buscar a lista de categorias que serão usadas no filtro de select.
        const buscarCategorias = async() => {
            try {
              const resposta = await api.get('/categories'); //Buscamos a lista no banco.

              console.log("CATEGORIAS RECEBIDAS:", resposta.data);

              setCategorias(resposta.data); //Inserimos a lista no estado.
            } 
            catch(erro: any) {
               setErro(erro.message);
            }
        } 
        buscarCategorias(); //Ativamos a função de busca.
    },[])

    useEffect(() => { //Isso serve para pegar o usuário logado do localStorage e atualizar o estado 'user', pois sem isso os botões que só devem aparecer para um admin n aparecem. Pois o estado começa como 'null'.

        const usuario = localStorage.getItem("user");

        if(usuario) { //Se usuário estiver logado
            setUser(JSON.parse(usuario)); //Coloca os dados do usuário no estado 'user'.
        }

    }, []);


    const excluir = async (id: number) => {
        try {
           console.log("entrou na funnção excluir");
           const resposta = await api.delete(`articles/${id}`); //Excluímos o artigo passando o 'id' dele na rota/URL (${id}). Isso porque configuramos em api/artigos que seria pelo id.
           console.log(resposta);
           setSucesso("Artigo excluído com sucesso.");

            buscarArtigos(paginaAtual); //Após a exclusão chamamos a função que busca os artigos, assim atualizamos.
        } 
        catch(erro: any) {
            setErro(erro.message)
        }
    }

    function abrirPopup(A: ArtigoLista) {
        setArtigoApagando(A); 
        //Função que abre o popup de exclusão.
    }
 
    return(
        <div className="flex flex-col py-10 gap-11 px-10">
            <div className="flex justify-center">
                <h1 className="text-3xl">Artigos Cadastrados</h1>
            </div>
            
            <div className="flex flex-col xl:flex-row gap-3">
            <div className="relative flex-1 min-w-0"> {/*Input do campo de busca por nome.*/}
               <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 bg-white" size={18} />

               <input name="busca" value={textoBusca} placeholder="Pesquisar por título, descrição ou conteúdo." className="bg-white p-2 w-full rounded-lg border-2 border-gray-300" onChange={(e) => setTextoBusca(e.target.value)} onKeyDown={(e) => {
               if (e.key === "Enter") {buscarArtigos(1);}}}/> {/*O onKeyDown é para que a busca por texto só se ative depois que teclarmos 'enter'. Evita de ativar busca em toda letra digitada.*/}
            </div>

            {/*Abaixo é o campo select das categorias.*/}
                <select value={categoriaSelecionada} onChange={(e) => {const valor = e.target.value;
                setCategoriaSelecionada(valor); buscarArtigos(1, textoBusca, valor, statusSelecionado)}} className="flex h-10 w-52 bg-white border-2 border-gray-300 rounded-lg">
                    <option className="" value="">Todas as categorias</option>
                    {categorias.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}

                </select>

            {/*Abaixo é o campo select dos status.*/}
                <select value={statusSelecionado} onChange={(e) => {const valor = e.target.value; setStatusSelecionado(valor); buscarArtigos(1, textoBusca, categoriaSelecionada, valor)}} className="flex h-10 w-52 bg-white border-2 border-gray-300 rounded-lg">
                    <option className="" value="">Todos os status</option>
                    <option className="" value="Rascunho">Rascunho</option>
                    <option className="" value="Publicado">Publicado</option>
                    <option className="" value="Arquivado">Arquivado</option>
                </select>

            {user?.admin && (
            <div> {/*Renderização do botão de novo artigo. Note a condição acima, só mostra botão Novo Artigo se for para user admin.*/}
                    <button className="bg-[#2F4DF7] p-1 rounded-lg text-white mt-2 w-52 hover:bg-gray-600 hover:transition-transform duration-200 ease-in-out hover:translate-y-1" onClick={() => router.push("/pgs-dashboard/articles/new")} >Adicionar Artigo</button>
                </div>
            )}
            </div>

            {sucesso && ( <p className="text-green-600 text-xl text-center font-semibold mb-6"> {sucesso}</p>)}
            {/*Abaixo renderização dos cards para a versão de celular.*/}
            <div className="md:hidden flex flex-col gap-4">
                    {artigos.map((a) => (
                       <div key={a.id} className="bg-white p-5 rounded-lg shadow">
                          <h2 className="font-bold text-lg text-[#2f4df7]">{a.name}</h2>

                          <p>
                            <span className="font-bold">Categoria: </span>
                            {a.categoryName}
                          </p>

                          <p>
                            <span className="font-bold">Escrito por: </span>
                            {a.authorName}
                          </p>
                          
                          <p>
                            <span className="font-bold">Status: </span>
                            {a.status}
                          </p>

                          <p>
                            <span className="font-bold">Publicado em: </span>
                            {a.createdAt ? new Date(a.createdAt).toLocaleDateString('pt-BR') : '-' }
                          </p>

                          <div className="flex gap-2 mt-4">
                            <Link href={`/pgs-dashboard/articles/${a.id}`}>
                            <button className="border-2 border-gray-300 p-1.5 rounded-sm cursor-pointer">
                            <Eye width={15} height={15} />
                            </button>
                            </Link>

                            {user?.admin && (
                             <>
                             <Link href={`/pgs-dashboard/articles/${a.id}/edit`}>
                            <button className="border-2 border-gray-300 p-1.5 rounded-sm cursor-pointer">
                            <Pencil width={15} height={15} />
                            </button>
                            </Link>

                             <button className="bg-red-600 text-white p-1.5 rounded-sm drop-shadow-xl cursor-pointer" onClick={() => {abrirPopup(a)}}>
                                <Trash2 width={15} height={15} /></button>
                          </>
                          )}
                          </div>
                       </div>
                    ))}

                    {artigoApagando !== null && (
                    <>
                    <Modal isOpen={true} onClose={() => setArtigoApagando(null)}>
                        <p className="text-xl text-center font-bold">Deseja mesmo remover esse Artigo?</p>

                        <div className="flex gap-2">
                            <Button className="bg-red-600 hover:bg-red-400 py-1 px-4 rounded-lg text-white" onClick={()=> {excluir(artigoApagando.id); setArtigoApagando(null)}}>Remover</Button>

                            <Button className="bg-orange-600 hover:bg-orange-300 py-1 px-4 rounded-lg text-white" onClick={() => setArtigoApagando(null)}>Cancelar</Button>
                        </div>

                    </Modal>
                </>
                )}
            </div>

            {/*Abaixo renderização da tabela para versão pc e tablet. */}
            <div className="bg-white px-7 py-5 drop-shadow-xl rounded-lg overflow-hidden overflow-x-auto hidden md:block">
                <p className="mb-6"><span className="font-bold">Artigos: </span>{artigos.length}</p>

                {/*Abaixo o componente Table que renderiza a tabela.*/}
                <Table user={user} artigos={artigos} abrirPopup={abrirPopup}/>

                {artigoApagando !== null && (
                   <>
                    <Modal isOpen={true} onClose={() => setArtigoApagando(null)} className="w-115">
                        <p className="text-xl text-center font-bold">Deseja mesmo remover esse Artigo?</p>

                        <div className="flex gap-2">
                            <Button className="bg-red-600 hover:bg-red-400 py-1 px-4 rounded-lg text-white" onClick={()=> {excluir(artigoApagando.id); setArtigoApagando(null)}}>Remover</Button>

                            <Button className="bg-orange-600 hover:bg-orange-300 py-1 px-4 rounded-lg text-white" onClick={() => setArtigoApagando(null)}>Cancelar</Button>
                        </div>

                    </Modal>
                </>
                )}

                <div className="flex justify-center items-center gap-4 mt-6">

                  <Button
                  disabled={paginaAtual === 1}
                  onClick={() => buscarArtigos(paginaAtual - 1)} className="px-4 py-2 rounded bg-gray-200 disabled:opacity-50 hover:bg-[#2f4df7] hover:text-white"
                   >
                    Anterior
                  </Button>

                  <span>
                       Página {paginaAtual} de {totalPaginas}
                  </span>

                 <Button
                 disabled={paginaAtual === totalPaginas}
                 onClick={() => buscarArtigos(paginaAtual + 1)} className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50 hover:bg-[#2f4df7] hover:text-white">
                 Próxima</Button>

                 </div>
        
            </div>
        </div>
    )
}