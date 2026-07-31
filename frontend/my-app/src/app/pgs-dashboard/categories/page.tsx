'use client';
import {useState, useEffect} from 'react';
import {api} from '../../../services/api'; 
//Importamos o módulo 'api' que encapsula o Axios. Ele centraliza a conexão com o servidor na porta 4000, permitindo que  façamos chamadas para a API sem precisar repetir o endereço base em cada página.
import Modal from '../../../components/Modal';
import Formulario from '../../../components/Form';
import Input from '../../../components/Input';
import Button from '../../../components/Button';
import TabelaCategoria from '../../../components/TableCategory';
import { Trash2, Pencil, Search, Eye } from 'lucide-react';

type Category = {
   id: number,
   name: string,
   parent_id: number
} //Tipamos os campos de categorias, isso será usado para buscarmos a lista de categorias do banco.

type FormData = {
    name: string,
    parent_id: number | null
}//Criamos um tipo para o formData. útil para enviarmos o formulário de 'edição' com os dados dos campos todos juntos.

type FormDataCadastro = {
    name: string,
    parent_id: number | null
} 
//Criamos um tipo somente para o formulário de 'cadastro' de categorias que teremos aqui em 'categories'.

export default function Categories() {
    const [categorias, setCategorias] = useState<Category[]>([]); //Estado que busca a lista de categorias.
    const [formData, setFormData] = useState<FormData>({
        name: '',
        parent_id: null
    }); //Passamos o modelo da interface de 'formData' como valor inicial do useState porque o valor que vier no formulário DEVE estar nesse formato de tipos.
    const [formDataCadastro, setFormDataCadastro] = useState<FormDataCadastro>({
        name: '',
        parent_id: null
        }); //Passamos o modelo da interface de 'FormDataCadastro' como valor inicial do useState porque o valor que vier no formulário DEVE estar nesse formato de tipos.
    const [erro, setErro] = useState(''); //Guarda os erros das requests.
    const [erroGlobal, setErroGlobal] = useState(''); //Armazena a mensagem de erro que avisa quando o formulário é enviado sem ser preenchido.
    const [formErros, setFormErros] = useState({name: '', parent_id: ''}); //Criamos um estado único para guardar todas as mensagens de erro das validações do form.
    const [sucesso, setSucesso] = useState(''); //Estado que guarda as mensagens de sucesso ao 'remover' e ao 'editar' categorias.
    const [categoriaExcluindo, setCategoriaExcluindo] = useState<Category | null>(null); //Estado que abre o popup de confirmação de exclusão de categorias.
    const [categoriaEditando, setCategoriaEditando] = useState<Category | null>(null); //Estado que abre o formulário de edição de categorias.
    const [visibleForm, setVisibleForm] = useState(false); //Estado que abre e fecha o formulário de cadastro.

    useEffect(() => {
        const buscarCategorias = async() => {
            try {
              const resposta = await api.get('/categories'); //Buscamos a lista no banco.

              setCategorias(resposta.data); //Inserimos a lista no estado.
            } 
            catch(erro: any) {
               setErro(erro.message);
            }
        } 
        buscarCategorias(); //Ativamos a função de busca.
    },[])

    useEffect(() => { //Esse é para fazer a mensagem de 'excluído' ou 'editado' com sucesso sumir sozinho após alguns segundos.
    if (!sucesso) return;
    const timer = setTimeout(() => {
        setSucesso("");
    }, 3000);
    return () => clearTimeout(timer);
    }, [sucesso]);

    const excluir = async(id: number) => {
        try {
           console.log("Entrou na função excluir");
           const resposta = await api.delete(`/categories/${id}`); 
           //Excluímos a categoria passando o 'id' dela na rota/URL (${id}). Isso porque configuramos em api/categorias que seria pelo id.

           setSucesso("Categoria excluída com sucesso.");

           const novaLista = await api.get('/categories');
           setCategorias(novaLista.data); //Após a exclusão, fazemos uma nova busca da lista de categorias, para atualizar na tela. 
        } 
        catch(erro: any) {
           setErro(erro.message)
        }
    }

    function abrirPopupExclusao(Categoria: Category) {
        setCategoriaExcluindo(Categoria); //Função que abre o popup de confirmação de exclusão de categorias.
    }

    function abrirFormEdicao(Categoria: Category) {
        setCategoriaEditando(Categoria); //Função que abre o form de edição de categorias.
    }

    function abrirOuFecharFormCadastro() {
        setVisibleForm((estadoAnterior) => !estadoAnterior)
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => { //'e' é o nome que demos ao evento. O navegador cria ele sempre que digitamos algo. 
    //React.ChangeEvent: Isso é uma instrução que o React nos dá. Ele está dizendo: "Ei, TypeScript, este não é um evento qualquer; é um evento de mudança em algum elemento da página".
    //<HTMLInputElement>: Isso é o mais importante! Ele está especificando exatamente qual tipo de elemento disparou a mudança. Ao dizer que é um HTMLInputElement, o TypeScript "abre a caixa de ferramentas" correta.
       const {name, value} = e.target; //O e.target é o elemento HTML que disparou esse evento (o input onde você está digitando). 'name' se refere ao atributo name de todos os inputs (não só ao input name). E value é o texto que foi digitado (em qualquer input). Pois essa função toda é reutilizável.
       setFormDataCadastro({
        ...formDataCadastro,
        [name]:
            name === "parent_id"
      ? (
      value === ""
        ? null
        : isNaN(Number(value))
          ? null
          : Number(value)
    )
  : value
}); 
       //. (spread operator) copia todos os dados que já estavam no estado. Sem isso, você perderia o que já tinha digitado nos outros campos. [name]: value: Isso se chama Computed Property Name. O React usa o valor da variável name como a chave do objeto. Se o name for "email", ele atualiza email: value. Se o name for "password", ele atualiza password: value.
    } //Essa função ativa todos os campos de input e também coloca os valores digitado em cada campo no 'formData'. 

    const handleEditar = async (e: React.FormEvent) => {
           e.preventDefault(); 
           //Serve para impedir o refresh do formulário
           const isFormValid = () => {
            //Função que verifica se os estados de erro estão vazios e se os campos foram preenchidos.
            return (formErros.name === '' && formErros.parent_id === '' && formData.name !== '');
           };
           //Se NÃO for válido, dispara o erro global e para.
           if (!isFormValid()) {
            setErroGlobal("Por favor, preencha todos os campos corretamente.");
            return;
           }
           //Se passou aqui, está tudo certo!
           setErroGlobal(""); 
           //Limpa qualquer erro antigo.
           try {
            await api.put(`/categories/${categoriaEditando?.id}`, {
                name: formData.name, parent_id: formData.parent_id
            });
            setCategoriaEditando(null); 
            //Fecha o popup depois que salva.
            const novaLista = await api.get('/categories');
            setCategorias(novaLista.data); 
            //Buscamos uma nova lista depois da edição, para atualizar ela. 
            setSucesso("Categoria editada com sucesso.");
        } catch(erro: any) {
            console.log("Erro retornado pelo servidor:", erro.response?.data);
            alert('Erro: ' + (erro.response?.data?.erro || "Erro ao editar categoria"));
        }
    } 

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); //Isso impede o 'refresh' do form.
        const isFormValid = () => {
            return( formErros.name === '' && formErros.parent_id === '' && formDataCadastro.name !== ''
            ) //Aqui os 'erros.algumaCoisa' checam se os campos não tem erros, já os 'formData.algumaCoisa' checam se os campos não estão vazios. 
        }
        if(!isFormValid()) {
           setErroGlobal("Preencha todos os campos corretamente."); //Se o formulário não for válido, setamos a mensagem de erro global.
           return //E retornamos para que o formulário não seja enviado.
        }
        setErroGlobal(''); //Se o formulário for válido, limpamos a mensagem de erro global.
        const payload = { //Criamos um objeto com todos os campos que o back-end exige. 
            name: formDataCadastro.name,
            parent_id: formDataCadastro.parent_id
        };
        console.log("Dados sendo enviados para o Back-end:", payload)
        try {
           await api.post('/categories', payload) //Aqui fazemos a requisição de envio do formulário, por isso puxamos 'api' que importamos no topo do arquivo, pois ela nos conecta com o 'express'. Passamos o método 'post', a rota '/categories' e o formData/userData que possui os dados da requisição. userData é o formData sem o 'confirmPassword'.
           alert('Cadastrado');
           setFormDataCadastro({ name: '', parent_id: null}); //Opcional, limpa o form após o envio. 
           setVisibleForm(false);
           const res = await api.get('/categories');
           setCategorias(res.data);
           setSucesso("Categoria criada com sucesso.")
        } catch (erro: any) {
           console.error("Erro do servidor:", erro.response?.data);
           setErroGlobal("Erro ao cadastrar. Verifique o console do navegador.");
        }; //Essa handle é somente para o formulário de cadastro.
    }

    const handleChangeEdicao = (e: React.ChangeEvent<HTMLInputElement>) => { 
        const {name, value} = e.target; 
        setFormData({
        ...formData,
        [name]:
            name === "parent_id"
                ? (
                    value === ""
                        ? null
                        : isNaN(Number(value))
                            ? null
                            : Number(value)
                )
                : value
    });
    } //Essa handlechange é somente para o form de editar.

     const validarName = (valor: string) => {
        let mensagem = ""; 
        if(valor === "") {
            mensagem = "Insira uma categoria";
        } 
        setFormErros(prev => ({...prev, name: mensagem}));
    }

    return(
        <div className="flex flex-col py-10 gap-11 px-10">
            <div className="flex justify-center">
                <h1 className="text-3xl">Categorias Cadastradas</h1>
            </div>
            <div>
                 <Button className="bg-[#2F4DF7] p-1 rounded-lg text-white mt-2 w-50 hover:bg-gray-600 hover:transition-transform duration-200 ease-in-out hover:translate-y-1" onClick={abrirOuFecharFormCadastro}>Adicionar Categoria</Button>
            </div>
            {visibleForm && (
                <>
                <Modal isOpen={visibleForm} onClose={abrirOuFecharFormCadastro}>
                    <Formulario onSubmit={handleSubmit}>

                        <p className="text-xl text-center font-bold">Adicione uma categoria abaixo</p>

                        <Input name="name" value={formDataCadastro.name} onChange={(e) => {handleChange(e); validarName(e.target.value); setErroGlobal("")}} placeholder="Insira um nome" error={formErros.name} label="Nome da Categoria"/>

                        <Input name="parent_id" value={formDataCadastro.parent_id ?? ''} onChange={(e) => {handleChange(e);validarName(e.target.value); setErroGlobal("")}} placeholder="Insira o 'id' da categoria pai desta" error={formErros.parent_id} label="Categoria Pai *Opcional"/>

                        {erroGlobal && (<p className="text-red-500 text-sm">{erroGlobal}</p>)}

                        <Button className="bg-[#2F4DF7] p-1 rounded-lg text-white mt-2 hover:transition-transform duration-200 ease-in-out hover:translate-y-1" type="submit">Criar Categoria</Button>

                        <Button className="bg-gray-400 p-1 rounded-lg text-white hover:transition-transform duration-200 ease-in-out hover:translate-y-1"  type="button" onClick={abrirOuFecharFormCadastro}>Cancelar</Button>
                    </Formulario>
                </Modal>
                </>
            )}

            <div className="bg-white px-7 py-5 rounded-lg drop-shadow-xl">
                <p className="mb-6"><span className="font-bold">Categorias: </span>{categorias.length}</p>
                {sucesso && ( <p className="text-green-600 text-xl text-center font-semibold mb-6"> {sucesso}</p>)}

                {/*Renderização dos cards de categorias para mobile. */}
                <div className="md:hidden flex flex-col gap-4">
                    {categorias.map((c) => (
                        <div key={c.id} className="bg-white p-5 rounded-lg shadow">

                            <p className="font-bold text-lg text-[#2f4df7]">ID: {c.id}</p>

                            <p>
                            <span className="font-bold">Categoria: </span>
                            {c.name}
                          </p>

                          <p>
                            <span className="font-bold">Parent_id: </span>
                            {c.parent_id}
                          </p>

                          <div className="flex gap-2 mt-4">
                            <Button className="bg-red-600 text-white p-1.5 rounded-sm drop-shadow-xl cursor-pointer w-10 flex justify-center items-center" onClick={() => {abrirPopupExclusao(c)}}> <Trash2 width={15} height={15}/></Button>

                            <Button className="bg-green-600 text-white p-1.5 rounded-sm drop-shadow-xl cursor-pointer w-10 flex justify-center items-center" onClick={() => {abrirFormEdicao(c)}}><Pencil width={15} height={15}/> </Button>
                          </div>
                        </div>
                    ))}
                </div>
                
                <div className="hidden md:block overflow-x-auto">
                {/*Renderização da tabela de categorias para pc e tablet.*/}
                <TabelaCategoria categorias={categorias} abrirFormEditar={abrirFormEdicao} abrirPopupExcluir={abrirPopupExclusao} />
                </div>

                {categoriaExcluindo !== null && (
                    <>
                    <Modal isOpen={categoriaExcluindo !== null} onClose={() => setCategoriaExcluindo(null)} className="w-150">
                        <p className="text-xl text-center font-bold">Deseja mesmo remover essa categoria?</p>

                        <div className="flex gap-2">
                            <Button className="bg-red-600 hover:bg-red-400 py-1 px-4 rounded-lg text-white" onClick={()=> {excluir(categoriaExcluindo.id); setCategoriaExcluindo(null)}}>Remover</Button>

                            <Button className="bg-orange-600 hover:bg-orange-300 py-1 px-4 rounded-lg text-white" onClick={() => setCategoriaExcluindo(null)}>Cancelar</Button>
                        </div>
                    </Modal>
                    </>
                )}

                {categoriaEditando !== null && (
                     <Modal isOpen={categoriaEditando !== null} onClose={() => setCategoriaEditando(null)} title="Editar Categoria">

                        <p className="text-xl font-bold">Editar Categoria</p>

                        <Formulario onSubmit={handleEditar}>
                            
                            <Input name="name" value={formData.name} onChange={(e) => {handleChangeEdicao(e); validarName(e.target.value)}} placeholder="Insira uma categoria" error={formErros.name} label="Nome da Categoria"/>

                            <Input name="parent_id" value={formData.parent_id ?? ''} onChange={(e) => {handleChangeEdicao(e);}}placeholder="Insira o id de uma categoria pai." label="Id da categoria pai. *Opcional"/>

                            <Button className="bg-[#2F4DF7] p-1 rounded-lg text-white mt-2 hover:bg-gray-600 hover:transition-transform duration-200 ease-in-out hover:translate-y-1" type="submit">Alterar Categoria</Button>

                            <Button className="bg-orange-600 p-1 rounded-lg text-white hover:bg-orange-300 hover:transition-transform duration-200 ease-in-out hover:translate-y-1" onClick={() => setCategoriaEditando(null)}>
                                Cancelar
                            </Button>
                        </Formulario>
                     </Modal>
                )}

            </div>
        </div>
    )
}