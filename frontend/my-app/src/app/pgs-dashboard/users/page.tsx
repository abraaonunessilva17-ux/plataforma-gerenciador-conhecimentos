'use client'
import {useState, useEffect} from 'react';
import {api} from '../../../services/api'; 
//Importamos o módulo 'api' que encapsula o Axios. Ele centraliza a conexão com o servidor na porta 4000, permitindo que  façamos chamadas para a API sem precisar repetir o endereço base em cada página.
import Modal from '../../../components/Modal';
import Formulario from '../../../components/Form';
import Input from '../../../components/Input';
import Button from '../../../components/Button';
import Checkbox from '../../../components/Checkbox';
import TabelaUsuario from '../../../components/TableUser';

type Usuario = {
    id: number,
    name: string,
    email: string,
    admin: boolean
} 
//Tipamos os campos que os usuários terão. Útil para buscar a lista do back, abrir popup de confirmação de exclusão e edição.

type FormData = {
    name: string,
    email: string,
    admin: boolean
}
//Criamos um tipo para o formdata. útil para enviarmos o formulário de 'edição' com os dados dos campos todos juntos.

type FormDataCadastro = {
    name: string,
    email: string,
    password: string,
    confirmPassword?: string,
    admin: boolean
} 
//Criamos um tipo somente para o formulário de 'cadastro' de usuários que teremos aqui em 'users'.

export default function Users() {
    const [users, setUsers] = useState<Usuario[]>([]); //Para buscar a lista de usuários do back.
    const [formData, setFormData] = useState<FormData>({
            name: '',
            email: '',
            admin: false
        }) 
    //Passamos o modelo da interface de 'FormData' como valor inicial do useState porque o valor que vier no formulário DEVE estar nesse formato de tipos
    const [formDataCadastro, setFormDataCadastro] = useState<FormDataCadastro>({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        admin: false
    }); //Passamos o modelo da interface de 'FormDataCadastro' como valor inicial do useState porque o valor que vier no formulário DEVE estar nesse formato de tipos.
    const [erro, setErro] = useState(""); 
    //Para o erro da busca dos usuários.
    const [formErros, setFormErros] = useState({name: '', email: '', password: '', confirmPassword: ''}); 
    //Criamos um estado único para guardar todas as mensagens de erro das validações do form.
    const [erroGlobal, setErroGlobal] = useState('');
    //Armazena a mensagem de erro que avisa quando o formulário é enviado sem ser preenchido.
    const [sucesso, setSucesso] = useState("");
    //Estado que informa o sucesso de excluir e de editar.
    const [usuarioApagando, setUsuarioApagando] = useState<Usuario | null>(null); 
    //Estado que abre o popup de confirmação de exclusão de usuário.
    const [usuarioEditando, setUsuarioEditando] = useState<Usuario | null>(null); //Estado que abre o formulário de edição de usuário.
    const [visibleForm, setVisibleForm] = useState(false); //Estado que abre e fecha o formulário de cadastro.

    useEffect(() => {
        const buscarUsuarios = async () => {
            try {
              const resposta = await api.get('/users');
              setUsers(resposta.data)
            } 
            catch(erro: any) {
              setErro(erro.message)
            }
        }
        buscarUsuarios(); 
        //Ativamos a função que busca os usuários no banco.
    },[]);

    useEffect(() => { //Esse é para fazer a mensagem de 'excluído' ou 'editado' com sucesso sumir sozinho após alguns segundos.
    if (!sucesso) return;
    const timer = setTimeout(() => {
        setSucesso("");
    }, 3000);
    return () => clearTimeout(timer);
    }, [sucesso]);

    const excluir = async (id: number) => {
        try {
            console.log('Entrou na função excluir');
            const resposta = await api.delete(`/users/${id}`); 
            //Excluímos o usuário passando o 'id' dele na rota/URL (${id}). Isso porque configuramos em api/usuarios que seria pelo id.
            console.log(resposta);
            setSucesso("Usuário excluído com sucesso.");
            const novaLista = await api.get('/users');
            setUsers(novaLista.data); 
            //Buscamos uma nova lista depois da exclusão, para atualizar ela. 
        }
        catch(erro: any) {
            setErro(erro.message)
        }
    }

    function abrirPopup(User: Usuario) {
        setUsuarioApagando(User); 
        //Função que abre o popup.
    }

    function abrirFormularioEditar(User: Usuario) {
        setUsuarioEditando(User); 
        //Função que abre o formulário de edição.

        setFormData({
        name: User.name,
        email: User.email,
        admin: User.admin
        }); //Isso preenche os campos do form de edição com os valores correspondentes de cada usuário.

        setFormErros({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
        }); //Isso limpará os erros dos campos.

        setErroGlobal('');
    }

    function abrirOuFecharFormCadastro() {
        setVisibleForm((estadoAnterior) => !estadoAnterior)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); //Isso impede o 'refresh' do form.
        const isFormValid = () => {
            return( formErros.name === '' && formErros.email === '' && formErros.password === '' && formErros.confirmPassword === '' && formDataCadastro.name !== '' && formDataCadastro.email !== '' && formDataCadastro.password !== ''
            ) //Aqui os 'erros.algumaCoisa' checam se os campos não tem erros, já os 'formData.algumaCoisa' checam se os campos não estão vazios. 
        }
        if(!isFormValid()) {
           setErroGlobal("Preencha todos os campos corretamente."); //Se o formulário não for válido, setamos a mensagem de erro global.
           return //E retornamos para que o formulário não seja enviado.
        }
        setErroGlobal(''); //Se o formulário for válido, limpamos a mensagem de erro global.
        const payload = { //Criamos um objeto com todos os campos que o back-end exige. 
            name: formDataCadastro.name,
            email: formDataCadastro.email,
            password: formDataCadastro.password,
            admin: formDataCadastro.admin
        };
        console.log("Dados sendo enviados para o Back-end:", payload)
        try {
           await api.post('/users', payload) //Aqui fazemos a requisição de envio do formulário, por isso puxamos 'api' que importamos no topo do arquivo, pois ela nos conecta com o 'express'. Passamos o método 'post', a rota '/users' e o formData/userData que possui os dados da requisição. userData é o formData sem o 'confirmPassword'.
           alert('Cadastrado');
           setFormDataCadastro({ name: '', email: '', password: '', confirmPassword: '', admin: false }); //Opcional, limpa o form após o envio. 
           setVisibleForm(false);
           const res = await api.get('/users');
           setUsers(res.data);
           setSucesso("Usuário cadastrado com sucesso.")
        } catch (erro: any) {
           console.error("Erro do servidor:", erro.response?.data);
           setErroGlobal("Erro ao cadastrar. Verifique o console do navegador.");
        }; //Essa handle é somente para o formulário de cadastro.
    }

    const handleEditar = async (e: React.FormEvent) => {
           e.preventDefault(); 
           //Serve para impedir o refresh do formulário
           const isFormValid = () => {
            //Função que verifica se os estados de erro estão vazios e se os campos foram preenchidos.
            return (formErros.name === '' && formErros.email === '' && formData.name !== '' && formData.email !== '');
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
            await api.put(`/users/${usuarioEditando?.id}`, {
                name: formData.name, email: formData.email, admin: formData.admin
            });
            setUsuarioEditando(null); 
            //Fecha o popup depois que salva.
            const novaLista = await api.get('/users');
            setUsers(novaLista.data); 
            //Buscamos uma nova lista depois da edição, para atualizar ela. 
            setSucesso("Usuário editado com sucesso.");
        } catch(erro: any) {
            console.log("Erro retornado pelo servidor:", erro.response?.data);
            alert('Erro: ' + (erro.response?.data?.erro || "Erro ao editar usuário"));
        }
    } 

    const validarName = (valor: string) => {
        let mensagem = ""; 
        if(valor === "") {
            mensagem = "Insira um nome";
        } else if(valor.length > 0 && valor.length < 9) {
            mensagem = "Nome muito curto";
        }
        setFormErros(prev => ({...prev, name: mensagem}));
    }

    const validarEmail = (valor: string) => {
        let mensagem = ""; //Estado temporário que guarda a mensagem de erro.
        if(valor.length > 0 && valor.length < 9) { //Se o texto do email for maior que zero e menor que 9.
            mensagem = "E-mail muito curto";
        } else if (valor.length > 0 && !valor.includes('@')) { //Se o texto do email for maior que zero e se não tiver '@'.
            mensagem = "Insira  um '@'.";
        }
        setFormErros(prev => ({...prev, email: mensagem})); //setFormErros está colocando o 'texto de erro' dentro do objeto/estado que guarda as mensagens de erro. 
    }

    //----------Validaremos os campos para o form de cadastro:
    const validarSenha = (valor: string) => {
        let mensagem = '';
        //Regras de validação Regex.
        const temNumero = /\d/; //Verifica se tem pelo menos um número.
        const temMaiuscula = /[A-Z]/; //Verifica se tem pelo menos uma maiúscula.
        const temSimbolo = /[!@#$%^&*(),.?":{}|<>]/; //Verifica símbolos especiais.
        if(valor === "") {
            mensagem = "Campo 'Senha' obrigatório.";
        } else if(valor.length < 8) {
            mensagem = "Senha muito curta.";
        } else if (!temNumero.test(valor)) {
            mensagem = "A senha precisa de pelo menos um número.";
        } else if (!temMaiuscula.test(valor)) {
            mensagem = "A senha precisa de uma letra maiúscula.";
        } else if (!temSimbolo.test(valor)) {
            mensagem = "A senha precisa de um símbolo especial (!@#...)."; 
        }
        setFormErros(prev => ({...prev, password: mensagem}));
    }

    const validarConfirmPassword = (valor: string) => {
        let mensagem = '';
        if(valor === "") {
            mensagem = "Campo 'Confirmar Senha' obrigatório.";
        }
        else if(valor !== formDataCadastro.password) {
            mensagem = "As senhas não coincidem.";
        }
        setFormErros(prev => ({...prev, confirmPassword: mensagem}));
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => { //'e' é o nome que demos ao evento. O navegador cria ele sempre que digitamos algo. 
    //React.ChangeEvent: Isso é uma instrução que o React nos dá. Ele está dizendo: "Ei, TypeScript, este não é um evento qualquer; é um evento de mudança em algum elemento da página".
    //<HTMLInputElement>: Isso é o mais importante! Ele está especificando exatamente qual tipo de elemento disparou a mudança. Ao dizer que é um HTMLInputElement, o TypeScript "abre a caixa de ferramentas" correta.
       const {name, value} = e.target; //O e.target é o elemento HTML que disparou esse evento (o input onde você está digitando). 'name' se refere ao atributo name de todos os inputs (não só ao input name). E value é o texto que foi digitado (em qualquer input). Pois essa função toda é reutilizável.
       setFormDataCadastro({...formDataCadastro, [name]: value}); //. (spread operator) copia todos os dados que já estavam no estado. Sem isso, você perderia o que já tinha digitado nos outros campos. [name]: value: Isso se chama Computed Property Name. O React usa o valor da variável name como a chave do objeto. Se o name for "email", ele atualiza email: value. Se o name for "password", ele atualiza password: value.
    } //Essa função ativa todos os campos de input e também coloca os valores digitado em cada campo no 'formData'. 

    const handleChangeEdicao = (e: React.ChangeEvent<HTMLInputElement>) => { 
        const {name, value} = e.target; 
        setFormData({...formData, [name]: value});
    } //Essa handlechange é somente para o form de editar.

    const handleCheckboxChangeCadastro = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormDataCadastro({...formDataCadastro, admin: e.target.checked});
    }; //Essa função serve para marcarmos o checkbox de que o usuário é admin ou não. Ela serve para adicionar o valor do checkbox no 'formData'. O valor será 'true' ou 'false'.

    const handleCheckboxChangeEdicao = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({...formData, admin: e.target.checked});
    }; //Essa função serve para marcarmos o checkbox de que o usuário é admin ou não. Ela serve para adicionar o valor do checkbox no 'formData'. O valor será 'true' ou 'false'. Essa função é apenas para o checkbox do formulário de edição.

    return(
        <div className="flex flex-col py-10 gap-11 px-10">
            <div className="flex justify-center">
                <h1 className="text-3xl">Usuários Cadastrados</h1>
            </div>
            <div>
                 <Button className="bg-[#2F4DF7] p-1 rounded-lg text-white mt-2 w-50 hover:bg-gray-600 hover:transition-transform duration-200 ease-in-out hover:translate-y-1" onClick={abrirOuFecharFormCadastro}>Adicionar Usuário</Button>
            </div>
            {visibleForm && (
                <>
                <Modal isOpen={visibleForm} onClose={abrirOuFecharFormCadastro}>
                    <p className="text-xl text-center font-bold">Adicione um usuário Abaixo</p>

                    <Formulario onSubmit={handleSubmit}>
                         <Input name="name" value={formDataCadastro.name} onChange={(e) => {handleChange(e); validarName(e.target.value); setErroGlobal("")}} placeholder="Insira um nome" error={formErros.name} label="Nome"/>

                         <Input name="email" value={formDataCadastro.email} onChange={(e) => {handleChange(e); validarEmail(e.target.value); setErroGlobal("")}} placeholder="Insira um email" error={formErros.email} label="Email"/>

                         <Input label="Senha" name="password" value={formDataCadastro.password} error={formErros.password} type="password" placeholder="Insira uma senha" onChange={(e) => {handleChange(e); validarSenha(e.target.value); setErroGlobal("")}} />

                         <Input label="Confirmar Senha" name="confirmPassword" value={formDataCadastro.confirmPassword ?? ''} error={formErros.confirmPassword} type="password" placeholder="Confirmar Senha" onChange={(e) => {handleChange(e); validarConfirmPassword(e.target.value); setErroGlobal("")}}/>

                         <Checkbox label="O usuário é admin?" checked={formDataCadastro.admin} onChange={handleCheckboxChangeCadastro} />

                         {erroGlobal && (<p className="text-red-500 text-sm">{erroGlobal}</p>)}

                         <Button className="bg-[#2F4DF7] p-1 rounded-lg text-white mt-2 hover:transition-transform duration-200 ease-in-out hover:translate-y-1" type="submit">Enviar</Button>

                         <Button className="bg-gray-400 p-1 rounded-lg text-white hover:transition-transform duration-200 ease-in-out hover:translate-y-1"  type="button" onClick={abrirOuFecharFormCadastro}>Cancelar</Button>
                    </Formulario>

                </Modal>
                </>
            )}
            <div className="bg-white px-7 py-5 rounded-lg drop-shadow-xl">
                <p className="mb-6"><span className="font-bold">Usuários: </span>{users.length}</p>
                {sucesso && ( <p className="text-green-600 text-xl text-center font-semibold mb-6"> {sucesso}</p>)}

                {/*Renderização dos cards de categorias para mobile. */}
                <div className="md:hidden flex flex-col gap-4">
                {users.map((u) => (
                  <div key={u.id} className="bg-white p-5 rounded-lg shadow">
                    
                    <p className="font-bold text-lg text-[#2f4df7]">ID: {u.id}</p>
                    
                    <p>
                        <span className="font-bold">Categoria: </span>
                        {u.name}
                     </p>
                    
                    <p>
                       <span className="font-bold">Parent_id: </span>
                        {u.email}
                    </p>

                    <p>
                       <span className="font-bold">Parent_id: </span>
                        {u.admin}
                    </p>
                    
                    <div className="flex gap-2 mt-4">
                    <Button className="bg-red-600 text-white p-1.5 rounded-sm drop-shadow-xl cursor-pointer w-20" onClick={() => {abrirPopup(u)}}> Remover </Button>
                    
                    <Button className="bg-green-600 text-white p-1.5 rounded-sm drop-shadow-xl cursor-pointer w-20" onClick={() => {abrirFormularioEditar(u)}}> Editar </Button>
                    </div>
                    </div>
                    ))}
                </div>

                {/*Renderização da tabela para versões de tablet e pc.*/}
                <div className="hidden md:block overflow-x-auto">
                   <TabelaUsuario usuarios={users} abrirFormEditar={abrirFormularioEditar} abrirPopupExcluir={abrirPopup}/>
                </div>

                {usuarioApagando !== null && (
                <>
                <Modal isOpen={usuarioApagando !== null} onClose={() => setUsuarioApagando(null)} className="w-120">

                    <p className="text-xl text-center font-bold">Deseja mesmo remover esse usuário?</p>

                  <div className="flex gap-2">
                      <Button className="bg-red-600 hover:bg-red-400 py-1 px-4 rounded-lg text-white" onClick={()=> {excluir(usuarioApagando.id); setUsuarioApagando(null)}}>
                        Remover
                      </Button>

                      <Button className="bg-orange-600 hover:bg-orange-300 py-1 px-4 rounded-lg text-white" onClick={() => setUsuarioApagando(null)}>Cancelar</Button>
                  </div>

                </Modal>
                </>
                )}
                {usuarioEditando !== null && (
                    <>
                    <Modal isOpen={usuarioEditando !== null} onClose={() => setUsuarioEditando(null)} title="Editar Usuário" >

                       <Formulario onSubmit={handleEditar}>
                         <p className="text-xl font-bold">Editar Usuário</p>

                         <Input name="name" value={formData.name} onChange={(e) => {handleChangeEdicao(e); validarName(e.target.value); setErroGlobal("")}} placeholder="Insira um Usuário" error={formErros.name} label="Usuário"/>

                         <Input name="email" value={formData.email} onChange={(e) => {handleChangeEdicao(e);}}placeholder="Insira o email." error={formErros.email} label="E-mail"/>

                         <Checkbox label="O usuário é admin?" checked={formData.admin} onChange={handleCheckboxChangeEdicao} /> 

                         <Button className="bg-[#2F4DF7] p-1 rounded-lg text-white mt-2 hover:bg-gray-600 hover:transition-transform duration-200 ease-in-out hover:translate-y-1" type="submit">Alterar Categoria</Button>

                         <Button className="bg-orange-600 p-1 rounded-lg text-white hover:bg-orange-300 hover:transition-transform duration-200 ease-in-out hover:translate-y-1" onClick={() => setUsuarioEditando(null)}>Cancelar
                        </Button>
                         
                       </Formulario>
                    </Modal>
                    </>
                )}
            </div>
        </div>
    )
}

