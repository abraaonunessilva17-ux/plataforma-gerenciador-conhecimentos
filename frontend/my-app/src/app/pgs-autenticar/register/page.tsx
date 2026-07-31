//Essa página será responsável apenas em abrigar o formulário de cadastro.

//Já que estamos usando APP ROUTES no Next.js toda vez que criarmos páginas, elas devem ser criadas dentro da pasta 'app', e em app devemos criar uma pasta (ex: users) e dentro da pasta um arquivo 'page.tsx' ou .jsx ou .js. OBS: O que dá mesmo nome à página é o nome da pasta que ela pertence.

//Já que estamos usando APP ROUTES, precisaremos importar nesse arquivo o 'use client', para permitir o uso de estados e eventos de clique.

//Importaremos também o 'axious' que foi criado em 'backend', pois sem ele não conseguremos fazer as requisições.

'use client'; //Permite que usemos no formulário o uso de estados e eventos de clique.
import {useState} from 'react'; 
import {api} from '../../../services/api'; //Importamos o módulo 'api' que encapsula o Axios. Ele centraliza a conexão com o servidor na porta 4000, permitindo que  façamos chamadas para a API sem precisar repetir o endereço base em cada página.
import { useRouter } from 'next/navigation'; //Importamos o useRouter aqui para que direcionemos o usuário para a página de 'login' logo após o cadastro.
import Link from 'next/dist/client/link'; //Importamos o Link do Next.js para podermos criar o link que manda para a página de login, caso o usuário já tenha uma conta.
import Formulario from '../../../components/Form'; 
import Input from '../../../components/Input';
import Button from '../../../components/Button';
import Checkbox from '../../../components/Checkbox';

interface User{ 
    name: string,
    email: string,
    password: string,
    confirmPassword: string, //Tornamos esse campo opcional, pois ele não será enviado para o banco de dados, mas apenas usado para validar se a senha foi digitada corretamente. 
    admin: boolean
} //Tivemos que criar a interface dos campos do formulário de usuário pois preciamos garantir que os dados cheguem no express no formato que o banco Postgre aceita. De acordo com o que configuramos.

export default function registroUsuario() {
    const [formData, setFormData] = useState<User>({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        admin: false
    }) //Passamos o modelo da interface de 'User' como valor inicial do useState porque o valor que vier no formulário DEVE estar nesse formato de tipos.

    const [erros, setErros] = useState({name: '', email: '', password: '', confirmPassword: ''}); //Criamos um estado único para guardar todas as mensagens de erro das validações do form.
    const [erroGlobal, setErroGlobal] = useState(''); //Armazena a mensagem de erro que avisa quando o formulário é enviado sem ser preenchido.
    const router = useRouter();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => { //'e' é o nome que demos ao evento. O navegador cria ele sempre que digitamos algo. 

    //React.ChangeEvent: Isso é uma instrução que o React nos dá. Ele está dizendo: "Ei, TypeScript, este não é um evento qualquer; é um evento de mudança em algum elemento da página".

    //<HTMLInputElement>: Isso é o mais importante! Ele está especificando exatamente qual tipo de elemento disparou a mudança. Ao dizer que é um HTMLInputElement, o TypeScript "abre a caixa de ferramentas" correta.

       const {name, value} = e.target; //O e.target é o elemento HTML que disparou esse evento (o input onde você está digitando). 'name' se refere ao atributo name de todos os inputs (não só ao input name). E value é o texto que foi digitado (em qualquer input). Pois essa função toda é reutilizável.
       setFormData({...formData, [name]: value}); //. (spread operator) copia todos os dados que já estavam no estado. Sem isso, você perderia o que já tinha digitado nos outros campos. [name]: value: Isso se chama Computed Property Name. O React usa o valor da variável name como a chave do objeto. Se o name for "email", ele atualiza email: value. Se o name for "password", ele atualiza password: value.
    } //Essa função ativa todos os campos de input e também coloca os valores digitado em cada campo no 'formData'. 
    
    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({...formData, admin: e.target.checked});
    }; //Essa função serve para marcarmos o checkbox de que o usuário é admin ou não. Ela serve para adicionar o valor do checkbox no 'formData'. O valor será 'true' ou 'false'.

    const validarName = (valor: string) => {
        let mensagem = ''; //Essa let armazena o texto de erro que as validações terão.

        if(valor === "") {
            mensagem =  "Campo 'Nome' obrigatório.";
        }
        setErros(prev => ({...prev, name: mensagem})); //Aqui usamos o 'prev' para pegar o estado anterior e atualizar apenas a chave 'name' do objeto de erros, sem perder os outros erros que possam existir.
    }

    const validarEmail = (valor: string) => {
        let mensagem = '';
        if(valor === "") {
            mensagem = "Campo 'E-mail' obrigatório.";
        }
        else if(valor.length > 0 && valor.length < 9) { //Se o texto do e-mail for maior que zero e menor que 9.
            mensagem = "E-mail muito curto.";
        }
        else if(valor.length > 0 && !valor.includes('@')) { //Se o texto do e-mail for maior que zero e se não tiver '@'.
            mensagem = "Insira um '@'."; 
        }
        setErros(prev => ({...prev, email: mensagem}));
    }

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

        setErros(prev => ({...prev, password: mensagem}));
    }

    const validarConfirmPassword = (valor: string) => {
        let mensagem = '';
        if(valor === "") {
            mensagem = "Campo 'Confirmar Senha' obrigatório.";
        }
        else if(valor !== formData.password) {
            mensagem = "As senhas não coincidem.";
        }
        setErros(prev => ({...prev, confirmPassword: mensagem}));
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); //Isso impede o 'refresh' do form.

        const isFormValid = () => {
            return( erros.name === '' && erros.email === '' && erros.password === '' && erros.confirmPassword === '' && formData.name !== '' && formData.email !== '' && formData.password !== ''
            ) //Aqui os 'erros.algumaCoisa' checam se os campos não tem erros, já os 'formData.algumaCoisa' checam se os campos não estão vazios. 
        }

        if(!isFormValid()) {
           setErroGlobal("Preencha todos os campos corretamente."); //Se o formulário não for válido, setamos a mensagem de erro global.
           return //E retornamos para que o formulário não seja enviado.
        }

        setErroGlobal(''); //Se o formulário for válido, limpamos a mensagem de erro global.

        {/*const {confirmPassword, ...userData} = formData; //Aqui extraímos o 'confirmPassword' do objeto 'formData' e criamos um novo objeto 'userData' que contém todos os outros campos. Isso é para que enviemos ao banco todos os campos, exceto o 'confirmPassword', que é somente para validação no front.*/}

        const payload = { //Criamos um objeto com todos os campos que o back-end exige. 
        name: formData.name,
        email: formData.email,
        password: formData.password,
        admin: formData.admin
        };
                
        console.log("Dados sendo enviados para o Back-end:", payload)
        try {
           await api.post('/users', payload) //Aqui fazemos a requisição de envio do formulário, por isso puxamos 'api' que importamos no topo do arquivo, pois ela nos conecta com o 'express'. Passamos o método 'post', a rota '/users' e o formData/userData que possui os dados da requisição. userData é o formData sem o 'confirmPassword'.
           alert('Cadastrado');

           setFormData({ name: '', email: '', password: '', confirmPassword: '', admin: false }); //Opcional, limpa o form após o envio. 

           router.push('/pgs-autenticar/login'); //Depois que o cadastro foi confirmado redireciona o usuário para a página 'login'.

        } catch (erro: any) {
           console.error("Erro do servidor:", erro.response?.data);
           setErroGlobal("Erro ao cadastrar. Verifique o console do navegador.");
        }
        
    }

    return(
        <div className="min-h-screen w-full flex flex-col items-center bg-gray-200 overflow-auto pt-10">
            <h1 className="text-2xl pb-10">Se cadastre abaixo.</h1>

            {/*Abaixo render do comp de form.*/}
            <Formulario onSubmit={handleSubmit}>
                
                <Input label="Nome" name="name" value={formData.name} error={erros.name} placeholder="Insira um nome" onChange={(e) => {handleChange(e); validarName(e.target.value); setErroGlobal("")}} /> 
                
                <Input label="Email" name="email" value={formData.email} error={erros.email} placeholder="Insira um e-mail" onChange={(e) => {handleChange(e); validarEmail(e.target.value); setErroGlobal("")}} /> 

                <Input label="Senha" name="password" value={formData.password} error={erros.password} type="password" placeholder="Insira uma senha" onChange={(e) => {handleChange(e); validarSenha(e.target.value); setErroGlobal("")}} />

                <Input label="Confirmar Senha" name="confirmPassword" value={formData.confirmPassword} error={erros.confirmPassword} type="password" placeholder="Digite a senha novamente" onChange={(e) => {handleChange(e); validarConfirmPassword(e.target.value); setErroGlobal("")}} /> 

                <Checkbox label="O usuário é admin?" checked={formData.admin} onChange={handleCheckboxChange} /> 

                {erroGlobal && (<p className="text-red-500 text-end text-sm">{erroGlobal}</p>)}

                <Button className="bg-[#2F4DF7] p-1 rounded-lg text-white mt-2 hover:bg-gray-600 hover:transition-transform duration-200 ease-in-out hover:translate-y-1" type="submit">Enviar</Button>

                <div className="text-center">
                    <Link href="/pgs-autenticar/login" className="text-sm text-[#2F4DF7]">
                    Já tem uma conta? Faça login.
                    </Link>
                </div>
            </Formulario>
        </div>
    )
}