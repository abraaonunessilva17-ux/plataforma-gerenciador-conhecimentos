'use client'
import { useEffect, useState } from "react";
import Link from 'next/link'; //Importamos o Link do Next.js para podermos criar o link das categorias do menu.
import Image from 'next/image'; //Importaremos uma imagem para o logo do menu.
import {
  FaGaugeHigh,
  FaNewspaper,
  FaTags,
  FaUsers,
  FaXmark
} from "react-icons/fa6";

type User = {
    id: number;
    name: string;
    email: string;
    admin: boolean;
} //Criamos um tipo para o usuário pois iremos conceder permissão total somente para 'admins', quem não for terá acesso reduzido.

interface SidebarProps {
    isOpen: boolean; //Estado atual recebido do pai (componente Layout.tsx), ele precisa saber se o valor é 'true' que significa que o menu está aberto.
    onCloseMenu: () => void //Aqui ficará uma função que vem de Layout.tsx para cá.
}

export default function Sidebar({ isOpen, onCloseMenu }: SidebarProps) {
    const [user, setUser] = useState<User | null>(null); //Criamos esse estado que será usado na condição de acesso do usuário, se for admin tem acesso toal, se não, acesso limitado.

    useEffect(() => { //Isso busca o usuário logado, será usado na permissão abaixo.
    const usuario = localStorage.getItem("user"); //Pegamos o usuário do 'localStorage'.

    if (usuario) { //Se usuário for true, se existir..
        setUser(JSON.parse(usuario)); //Adicionamos esse usuário ao estado 'user'.
    }
    }, []);

    return(
        <>
            {/*Overlay. Aparece apenas no mobile quando o menu estiver aberto.*/}
            <div
                onClick={onCloseMenu}
                className={`
                    fixed inset-0
                    bg-slate-900/80 backdrop-blur-sm
                    transition-opacity duration-300 md:hidden ${isOpen ? "opacity-100 pointer-events-auto z-40" : "opacity-0 pointer-events-none"}`} />

            {/*Aquie é o menu somente do mobile.*/}
            <aside className={`fixed top-0 left-0 z-50 w-64 h-screen bg-gray-900 text-white border-r-4 border-[#2FF7B4] flex flex-col transition-transform duration-300 md:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"} md:hidden`}>

                <div className="pt-11 px-5 flex flex-col items-baseline gap-3">

                    <button
                        className="text-white text-2xl md:hidden"
                        onClick={onCloseMenu}
                    >
                        <FaXmark />
                    </button>

                    <Image
                        src={"/logo3.webp"}
                        alt={"Logo do site"}
                        width={90}
                        height={90}
                    />
                </div>

                <nav className="flex flex-col gap-5 justify-center items-baseline flex-1 px-10">
                      <Link
                        href="/pgs-dashboard/dashboard"
                        className="flex items-center gap-2 w-40 hover:bg-gradient-to-r from-[#2f4df7] to-[#2FF7B4] px-2 py-2 rounded-sm hover:text-[#101828] hover:font-bold"
                    >
                        <FaGaugeHigh />
                        Dashboard
                    </Link>

                    <Link
                        href="/pgs-dashboard/articles"
                        className="flex items-center gap-2 w-40 hover:bg-gradient-to-r from-[#2f4df7] to-[#2FF7B4] px-2 py-2 rounded-sm hover:text-[#101828] hover:font-bold"
                    >
                        <FaNewspaper />
                        Artigos
                    </Link>
                    {user?.admin && (
                      <>
                      <Link
                        href="/pgs-dashboard/categories"
                        className="flex items-center gap-2 w-40 hover:bg-gradient-to-r from-[#2f4df7] to-[#2FF7B4] px-2 py-2 rounded-sm hover:text-[#101828] hover:font-bold"
                    >
                        <FaTags />
                        Categorias
                    </Link>

                    <Link
                        href="/pgs-dashboard/users"
                        className="flex items-center gap-2 w-40 hover:bg-gradient-to-r from-[#2f4df7] to-[#2FF7B4] px-2 py-2 rounded-sm hover:text-[#101828] hover:font-bold"
                    >
                        <FaUsers />
                        Usuários
                    </Link>
                    </>
                    )}
                </nav>

            </aside>
            
            {/*Aqui conteúdo da esquerda, menu de navegação. OBS: É o menu somente do PC.*/}
            <aside className="relative z-50 w-64 h-screen bg-gray-900 text-white border-r-4 border-[#2FF7B4] flex flex-col hidden md:flex">

                <div className="pt-11 px-10 flex flex-col items-baseline gap-3">
                     <Image
                        src={"/logo3.webp"}
                        alt={"Logo do site"}
                        width={90}
                        height={90}
                    />
                </div>

                <nav className="flex flex-col gap-5 justify-center items-baseline flex-1 px-10">

                    <Link
                        href="/pgs-dashboard/dashboard"
                        className="flex items-center gap-2 w-40 hover:bg-gradient-to-r from-[#2f4df7] to-[#2FF7B4] px-2 py-2 rounded-sm hover:text-[#101828] hover:font-bold"
                    >
                        <FaGaugeHigh />
                        Dashboard
                    </Link>

                    <Link
                        href="/pgs-dashboard/articles"
                        className="flex items-center gap-2 w-40 hover:bg-gradient-to-r from-[#2f4df7] to-[#2FF7B4] px-2 py-2 rounded-sm hover:text-[#101828] hover:font-bold"
                    >
                        <FaNewspaper />
                        Artigos
                    </Link>
                    {user?.admin && (
                    <>
                    <Link
                        href="/pgs-dashboard/categories"
                        className="flex items-center gap-2 w-40 hover:bg-gradient-to-r from-[#2f4df7] to-[#2FF7B4] px-2 py-2 rounded-sm hover:text-[#101828] hover:font-bold"
                    >
                        <FaTags />
                        Categorias
                    </Link>

                    <Link
                        href="/pgs-dashboard/users"
                        className="flex items-center gap-2 w-40 hover:bg-gradient-to-r from-[#2f4df7] to-[#2FF7B4] px-2 py-2 rounded-sm hover:text-[#101828] hover:font-bold"
                    >
                        <FaUsers />
                        Usuários
                    </Link>
                    </>
                    )}

                </nav>

            </aside>
        </>
    )
}