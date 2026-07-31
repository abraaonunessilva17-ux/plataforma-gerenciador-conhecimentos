//Essa será a página de edição de artigos. 
'use client';
import {useState, useEffect} from 'react';
import {api} from '../../../../../services/api'; 
//Importamos o módulo 'api' que encapsula o Axios. Ele centraliza a conexão com o servidor na porta 4000, permitindo que  façamos chamadas para a API sem precisar repetir o endereço base em cada página.
import { useParams } from "next/navigation";
import { useRouter } from 'next/navigation'; //Importamos o useRouter aqui para que direcionemos o usuário para a página de 'artigos' logo após a edição.
import TipTapEditor from '../../../../../components/TipTapEditor'; //Importamos o componente que nos permite editar o texto no formulário (colocar efeitos).
import Formulario from '../../../../../components/Form';
import Input from '../../../../../components/Input';
import Button from '../../../../../components/Button';
import Select from '../../../../../components/Select';

type ArtigoFormData = {
   id?: number
   name: string,
   description: string,
   imageUrl: string,
   content: string,
   categoryId: string | number | null,
   status: string;
} //Tipamos aqui para ser usado no FormData!

type Category = {
   id: number,
   name: string,
   parent_id: number
} //Tipamos os campos de categorias, isso será usado para buscarmos a lista de categorias do banco.

export default function EditarArtigo() {
    const [formData, setFormData] = useState<ArtigoFormData>({
                name: '',
                description: '',
                imageUrl: '',
                content: '',
                categoryId: null,
                status: 'Rascunho'
            }); //Passamos o modelo da interface de 'ArtigoFormData' como valor inicial do useState porque o valor que vier no formulário DEVE estar nesse formato de tipos.
    const [formErros, setFormErros] = useState({name: '', description: '', imageUrl: '', content: '', categoryId: '', status: ''}); 
    //Criamos um estado único para guardar todas as mensagens de erro das validações do form.
    const [erro, setErro] = useState(''); //Para a mensagem de erro da busca por artigos.
    const [erroGlobal, setErroGlobal] = useState('');
    //Armazena a mensagem de erro que avisa quando o formulário é enviado sem ser preenchido.
    const [sucesso, setSucesso] = useState("");
    //Estado que informa o sucesso de excluir e de editar.
    const [categorias, setCategorias] = useState<Category[]>([]); //Estado que busca a lista de categorias.
    const [token, setToken] = useState(""); //Isso guarda o token do usuário, necessário para enviar o formulário.
    const router = useRouter();

    const params = useParams(); 
    const id = params.id; //Criamos isso para pegar o 'id' do artigo do link. Será usado na handleSubmit.

    useEffect(() => {
        const buscarArtigo = async() => {//Fazemos uma busca pelo artigo, precisaremos dele para passar todos os conteúdos dele para o form de edição.
            try {
              const resposta = await api.get(`/articles/${id}`);

              console.log("ARTIGO:", resposta.data);
              console.log(resposta.data.imageUrl);
              console.log(typeof resposta.data.imageUrl);
              console.log(resposta.data.imageUrl);

              setFormData({...resposta.data, imageUrl: resposta.data.imageUrl ?? "", });
            } catch(erro: any) {
                setErro(erro.message);
            }
        }

        if(id) { //Se o artigo tiver 'id', ou seja, se o artigo existir no banco..
            buscarArtigo(); //Busca o artigo.
        }
    }, [id]);

    useEffect(() => {
        const buscarCategorias = async () => {
            try {
              const resposta = await api.get('/categories');

              setCategorias(resposta.data);

            } catch(erro: any) {
                console.log("ERRO:", erro);
                console.log("RESPOSTA:", erro.response?.data);
                setErro(erro.message)
            }
        }
        buscarCategorias(); 
    },[])


    useEffect(() => { //Esse é para fazer a mensagem de 'Salvo com sucesso' sumir sozinho após alguns segundos.
    if (!sucesso) return;
    const timer = setTimeout(() => {
        setSucesso("");
    }, 3000);
    return () => clearTimeout(timer);
    }, [sucesso]);


    useEffect(() => {//Isso é referente ao token do usuário que vai enviar o formulário.
    const tokenSalvo = localStorage.getItem("token"); //Pega o token do usuário do 'localStorage'.

    if (tokenSalvo) { //Se tiver um token salvo. Se for true.
        setToken(tokenSalvo); //Guardamos o token encontrado no estado 'token'.
    }
    }, []);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); //Isso impede o 'refresh' do form.
        const isFormValid = () => {
            return( formErros.name === '' && formErros.description === '' && formErros.imageUrl === '' && formErros.content === '' && formErros.categoryId === '' && formErros.status === '' && formData.name.trim() !== '' && formData.description.trim() !== '' && formData.imageUrl?.trim() !== '' && formData.content.trim() !== '' && formData.categoryId !== null && formData.status !== ''
            ) //Aqui os 'erros.algumaCoisa' checam se os campos não tem erros, já os 'formData.algumaCoisa' checam se os campos não estão vazios. 
        }
        if(!isFormValid()) {
           setErroGlobal("Preencha todos os campos corretamente."); //Se o formulário não for válido, setamos a mensagem de erro global.
           return //E retornamos para que o formulário não seja enviado.
        }
        setErroGlobal(''); //Se o formulário for válido, limpamos a mensagem de erro global.
        const payload = { //Criamos um objeto com todos os campos que o back-end exige. 
            name: formData.name,
            description: formData.description,
            imageUrl: formData.imageUrl,
            content: formData.content,
            categoryId: formData.categoryId,
            status: formData.status
        };
        console.log("Dados sendo enviados para o Back-end:", payload)
        console.log("TOKEN:", token);
        try {
           await api.put(`/articles/${id}`, payload, { headers: {
        Authorization: `Bearer ${token}`
    }
    }) //Aqui fazemos a requisição de envio do formulário, por isso puxamos 'api' que importamos no topo do arquivo, pois ela nos conecta com o 'express'. Passamos o método 'post', a rota '/articles'.
           alert('Editado');
           setSucesso("Usuário editado com sucesso.");
            router.push('/pgs-dashboard/articles'); //Depois que o cadastro foi confirmado redireciona o usuário para a página 'login'.
        } catch (erro: any) {
           console.error("Erro do servidor:", erro.response?.data);
           setErroGlobal("Erro ao editar. Verifique o console do navegador.");
        }; //Essa handle é somente para o formulário de cadastro.
    }

    const validarName = (valor: string) => {
        let mensagem = ""; 
        if(valor === "") {
            mensagem = "Insira um nome";
        }
        setFormErros(prev => ({...prev, name: mensagem}));
    }

    const validarDescription = (valor: string) => {
        let mensagem = ""; 
        if(valor === "") {
            mensagem = "Insira uma descrição";
        }
        setFormErros(prev => ({...prev, description: mensagem}));
    }

    const validarImageUrl = (valor: string) => {
        let mensagem = ""; 
        if(valor === "") {
            mensagem = "Insira um link";
        }
        setFormErros(prev => ({...prev, imageUrl: mensagem}));
    }

    const validarConteudo = (valor: string) => {
        let mensagem = ""; 
        if(valor === "") {
            mensagem = "Insira um conteúdo";
        }
        setFormErros(prev => ({...prev, content: mensagem}));
    }

    return(
        <div className="min-h-screen w-full flex flex-col items-center bg-gray-200 overflow-auto pt-10 pb-15">
            <h1 className="text-2xl pb-10">Editar artigo abaixo.</h1>

        {sucesso && (
        <p className="text-green-600 text-end text-sm">
        {sucesso}
        </p>)}

        <Formulario onSubmit={handleSubmit} className="w-90 md:w-130 lg:w-200">
            <Input label="Titulo" name="name" value={formData.name} error={formErros.name} placeholder="Insira um título" onChange={(e) => {setFormData({...formData, name: e.target.value}); validarName(e.target.value); setErroGlobal("");}} />
            
            <Input type="textarea" label="Description" name="description" value={formData.description} error={formErros.description} placeholder="Insira uma descrição" onChange={(e) => {setFormData({...formData, description: (e.target.value)}); validarDescription(e.target.value); setErroGlobal("")}}  />
            
            <Input label="Imagem do Artigo" name="imageUrl" value={formData.imageUrl} error={formErros.imageUrl} placeholder="https://" onChange={(e) => { setFormData({...formData, imageUrl: (e.target.value)}); validarImageUrl(e.target.value); setErroGlobal("")}}  /> 

            <div className="flex flex-col gap-1">
                <label>Conteúdo</label>
                <TipTapEditor value={formData.content}
                onChange={(content) => { setFormData({...formData, content, }); console.log(content); validarConteudo(content); setErroGlobal("")}}/>
                {formErros.content && (<p className="text-red-500 text-sm">{formErros.content}</p>)}
            </div>

            <div className="flex flex-col gap-1">
                <label>Categorias</label>
                 <Select value={formData.categoryId?.toString() ?? ""} onChange={(e) => setFormData({...formData, categoryId: e.target.value === "" ? null : Number(e.target.value)})} className="flex h-10 w-52 bg-white border-2 border-gray-300 rounded-lg"> 
                    <option value="">Selecione uma categoria</option> {categorias.map((c) => (
                    <option key={c.id} value={c.id}> {c.name} </option> ))} </Select>
            </div>
                
            <div className="flex flex-col gap-1">
                <label>Status</label>
                <Select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value }) } className="flex h-10 w-52 bg-white border-2 border-gray-300 rounded-lg">
                <option value="">Escolha uma categoria</option>
                <option value="Rascunho">Rascunho</option>
                <option value="Publicado">Publicado</option>
                <option value="Arquivado">Arquivado</option>
                </Select>
            </div>

            {erroGlobal && (<p className="text-red-500 text-end text-sm">{erroGlobal}</p>)}

            <div className="flex justify-center">
                   <Button className="w-100 bg-[#2F4DF7] p-1 rounded-lg text-white mt-2 hover:bg-gray-600 hover:transition-transform duration-200 ease-in-out hover:translate-y-1" type="submit">Editar Usuário</Button>
            </div>

        </Formulario>
        </div>
    )

}