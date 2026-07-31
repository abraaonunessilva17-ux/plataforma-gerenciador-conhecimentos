'use client'; //Permite que usemos no formulário o uso de estados e eventos de clique.
import {useState} from 'react'; 
import axios from 'axios'; //Importamos o axios no topo para usar na requisição.
import { useRouter } from 'next/navigation'; //Importamos o useRouter aqui para que direcionemos o usuário para a página de 'dashboard' logo aoós o login.
import Image from 'next/image'; //Importamos o Image do Next.js para utilizar a imagem e para podermos otimizá-la se necessário.
import Link from 'next/link'; //Importamos o Link do Next.js para podermos criar o link que manda para a página de cadastro, caso o usuário não tenha uma conta. 
import Formulario from '../../../components/Form'; 
import Input from '../../../components/Input';
import Button from '../../../components/Button';

//Define o formato da resposta que o seu back-end envia
interface AuthResponse {
    token: string;
    id: number;
    name: string;
    email: string;
    admin: boolean;
}
//Essa página será a página de login.
export default function Login() {
   const [email, setEmail] = useState('');
   const [password, setPassword] = useState('');
   const [erros, setErros] = useState({email: '', password: ''}); //Criamos um estado único para guardar todas as mensagens de erro das validações do form.
   const [erroGlobal, setErroGlobal] = useState(''); //Armazena a mensagem de erro que avisa quando o formulário é enviado sem ser preenchido.
   const router = useRouter();

   const handleLogin = async (e: React.FormEvent) => {
   e.preventDefault(); //Serve para impedir o refresh do formulário

   const isFormValid = () => {
    //Função que verifica se os estados de erro estão vazios e se os campos foram preenchidos.
    return (
        erros.email === '' && 
        erros.password === '' && 
        email !== '' && 
        password !== ''
    );
   };

   //Se NÃO for válido, dispara o erro global e para
    if (!isFormValid()) {
        setErroGlobal("Por favor, preencha todos os campos corretamente.");
        return;
    }

    //Se passou aqui, está tudo certo!
    setErroGlobal(""); // Limpa qualquer erro antigo

   try {
      const validar = await axios.post<AuthResponse>('http://localhost:4000/login', {email, password}) //Fazemos a busca usando 'post', pois estamos lidando com dados sensíveis (senhas), por isso usamos 'post'. Nesse caso os dados viajam no 'body' da requisição, e não na 'URL' se fosse GET, o que exporia a senha. Note que passamos em objeto os campos 'email' e 'password'. Note que os dados viajam no tipo que passamos com Type <AuthResponse>.

      //Abaixo salvaremos o 'token' do usuário logado no 'navegador' dele.
      localStorage.setItem('token', validar.data.token); //A Chave ('token'): É o nome da gaveta onde você vai guardar a informação. Você pode inventar qualquer nome, mas 'token' é o padrão. O Valor (validar.data.token): É o dado que veio do seu servidor (a "carteirinha" de autenticação que criamos no back-end).
      localStorage.setItem('user', JSON.stringify(validar.data)); //Guardamos também os dados do usuário. Mas para isso usamos JSON.stringify, pois o localStorage só entende texto, por isso convertemos os dados para um 'texto em formato de objeto'.

      //Fazemos isso para que os dados persistam lá, e quando no dia seguinte acessar a página, não precise colocar o login de novo.

      console.log(validar.data);

      router.push('/pgs-dashboard/dashboard'); //Depois que o login foi confirmado redireciona o usuário para a página 'dashboard'.

   } catch(erro: any) {
    console.log("Erro retornado pelo servidor:", erro.response?.data);
    alert('Erro: ' + (erro.response?.data?.erro || "Verifique seu e-mail ou senha"));
   }

}

  const validarEmail = (valor: string) => {
    let mensagem = ""; //Estado temporário que guarda a mensagem de erro.
    if(valor.length > 0 && valor.length < 9) { //Se o texto do email for maior que zero e menor que 9.
        mensagem = "E-mail muito curto";
    } else if (valor.length > 0 && !valor.includes('@')) { //Se o texto do email for maior que zero e se não tiver '@'.
        mensagem = "Insira  um '@'.";
    }

    setErros(prev => ({...prev, email: mensagem})); //setErros está colocando o 'texto de erro' dentro do objeto/estado que guarda as mensagens de erro. 
    }

   const validarSenha = (valor: string) => {
    let mensagem = "";

    //Regras de validação Regex.
    const temNumero = /\d/; //Verifica se tem pelo menos um número.
    const temMaiuscula = /[A-Z]/; //Verifica se tem pelo menos uma maiúscula.
    const temSimbolo = /[!@#$%^&*(),.?":{}|<>]/; //Verifica símbolos especiais.

    if(valor.length < 8) {
        mensagem = "Senha muito curta.";
    } else if (!temNumero.test(valor)) {
        mensagem = "A senha precisa de pelo menos um número."
    } else if (!temMaiuscula.test(valor)) {
        mensagem = "A senha precisa de uma letra maiúscula."
    } else if (!temSimbolo.test(valor)) {
        mensagem = "A senha precisa de um síbolo esoecial (!@#...).";
    }

    setErros(prev => ({...prev, password: mensagem}))
   }

  return(
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gray-200 overflow-auto">
        {/*Renderização dos componentes de formulário */}
        <Formulario onSubmit={handleLogin} className="lg:w-120" >
           <div className="flex items-center justify-center">
               <Image
               src="/logo1.webp"
               alt="Logo do Site"
               width={140}
               height={0}
               />
            </div>

            <p className="text-center text-2xl">Sign In</p>

            <Input label="E-mail" name="email" value={email} error={erros.email} placeholder="Insira um e-mail" onChange={(e) => {setEmail(e.target.value); validarEmail(e.target.value); setErroGlobal("")}}/>

            <Input label="Senha" name="password" value={password} error={erros.password} type="text" placeholder="Insira uma senha" onChange={(e) => {setPassword(e.target.value); validarSenha(e.target.value); setErroGlobal("")}} />

             <div className="flex flex-col gap-1 text-sm mt-2">
                <p className={password.length >= 8 ? "text-green-500" : "text-gray-500"}>
                {password.length >= 8 ? "✓" : "○"} 8 caracteres
                </p>
                <p className={/\d/.test(password) ? "text-green-500" : "text-gray-500"}>
                {/\d/.test(password) ? "✓" : "○"} Um número
                </p>
                <p className={/[A-Z]/.test(password) ? "text-green-500" : "text-gray-500"}>
               {/[A-Z]/.test(password) ? "✓" : "○"} Uma letra maiúscula
                </p>
                <p className={/[!@#$%^&*(),.?":{}|<>]/.test(password) ? "text-green-500" : "text-gray-500"}>
               {/[!@#$%^&*(),.?":{}|<>]/.test(password) ? "✓" : "○"} Um símbolo especial
                </p>
            </div>

            {erroGlobal && (<p className="text-red-500 text-end text-sm">{erroGlobal}</p>)}

            <Button className="bg-[#2F4DF7] p-1 rounded-lg text-white mt-2 hover:bg-gray-600 hover:transition-transform duration-200 ease-in-out hover:translate-y-1">Logar</Button>

            <div className="text-center">
                <Link href="/pgs-autenticar/register" className="text-sm text-[#2F4DF7]">
                  Criar uma conta
                </Link>
            </div>
        </Formulario>
    </div>
  )

}

