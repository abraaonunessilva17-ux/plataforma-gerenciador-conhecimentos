'use client'; //Permite que usemos no formulário o uso de estados e eventos de clique.
import {useState, useEffect} from 'react';
import Image from "next/image"; //Importaremos uma imagem para o logo do menu. 
import {useRouter} from 'next/navigation'; //Importamos o useRouter aqui para que direcionemos o usuário para a página de 'login' no caso de ele clicar em 'Sair' do menu.
import { LogOut } from "lucide-react";
import { FaBars } from "react-icons/fa6"

interface HeaderProps {
    funcaoAbrir: () => void
}


export default function Header({ funcaoAbrir }: HeaderProps) {
    const [user, setUser] = useState<User | null>(null);

    type User = {
     name: string;
     email: string;
};

    useEffect(() => {
  const storedUser = localStorage.getItem("user");

  if (storedUser) {
    setUser(JSON.parse(storedUser));
  }
}, []);


    const router = useRouter(); //Criamos essa const para usar o 'router' do Next.js, que nos permite redirecionar o usuário para outra página. 
 
    const logout = () => { //Função para 'Sair' ou deslogar. 
        localStorage.removeItem('user'); //Remove o 'user' do localStorage. Remove do navegador.
        router.push('/pgs-autenticar/login'); //Manda o usuário para a tela de login.
    }

    return (
    <header className="flex flex-col shadow-[0_0px_15px_rgba(0,0,0,0.50)] border-b-6 border-b-white">
       <div className="bg-[#2F4DF7] h-30">
        <nav className="max-w-7xl mx-auto h-full flex items-center flex-row px-5 md:px-10 py-2 gap-1">
            {/*Abaixo - renderização condicional. Se tiver usuário logado, cria o texto 'Olá' e o botão 'Sair'.*/}
            {user?.name ? ( 
                <>
                <div className="items-end flex-1 flex-row">
                  {/*
                  <Image
                   src={"/logo2.webp"}
                   alt={"Logo do site"}
                   width={70}
                   height={0}
                   className=""
                />
                */}
                <button className="text-white text-2xl md:hidden" onClick={funcaoAbrir}>
                <FaBars />
                </button>
                </div>

                <div className="flex items-center md:items-end gap-4 py-2 px-2 rounded-lg bg-[#101828] border-3 border-[#2ff7b4]">
                   <p className="text-white">
                    Olá, <span className="font-bold">{user.name}</span>
                   </p>
                   <button className="z-20 text-white hover:cursor-pointer hover:text-red-400 flex items-center gap-1" onClick={logout}>
                    <LogOut size={18}/>
                    Sair</button>
                </div>
                </>
            ) : 
            
            (
                <>
                <div className="items-baseline flex-1">
                   <Image
                   src={"/logo2.webp"}
                   alt={"Logo do site"}
                   width={70}
                   height={0}
                   />
                </div>

              <span className="text-white">
                Não logado
              </span>
              </>
            )}
        </nav>
       </div>
    </header>
  );
}