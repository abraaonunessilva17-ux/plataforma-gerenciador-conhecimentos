'use client'

type ArtigoLista = {
  id: number;
  name: string;
  description: string;
  categoryName: string;
  authorName: string;
  status: string;
  createdAt?: string; 
} //Criamos essa tipagem pois a tabela vai receber a lista completa de artigos e vai renderizar eles por meio desse componente.

type TableProps = {
    user: User | null; //Precisaremos do estado 'user' que vem da pg 'pai' para cá, pois será usado para renderizar de acordo com 'admin' ou não.
    artigos: ArtigoLista[] //Criamos essa prop para que exijamos da pg 'pai' a lista de artigos.
    abrirPopup: (artigo: ArtigoLista) => void; //Pediremos da pg 'pai' também a função que abre o popuo de excluir artigo.
}

type User = {
    id: number;
    name: string;
    email: string;
    admin: boolean;
} //Criamos um tipo para o usuário pois iremos conceder permissão total somente para 'admins', quem não for terá acesso reduzido. E esse valor de user virá como prop da pg 'pai' para cá.

import Link from 'next/link'; //Importamos o Link do Next.js para podermos criar o link que manda para a página de login, caso o usuário já tenha uma conta.
import { Trash2, Pencil, Search, Eye } from 'lucide-react';

export default function Tabela({artigos, user, abrirPopup}: TableProps) {
    return(
        <table className="w-full border-2 border-gray-300">{/*Deixa a tabela com mais largura.*/}
            <thead className="border-b">
                <tr className="bg-gray-200">
                    <th className="text-left p-3">ID</th>
                    <th className="text-left p-3">Título</th>
                    <th className="text-left p-3">Categoria</th>
                    <th className="text-left p-3">Escrito por</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-left p-3">Publicado em</th>
                    <th className="text-left p-3">Ações</th>
                </tr>
            </thead>

            <tbody>
                {artigos.map((a) => (
                <tr key={a.id} className="border-b">
                    <td className="p-3">{a.id}</td>
                    <td className="p-3 text-[#2f4df7]">{a.name}</td>
                    <td className="p-3">{a.categoryName}</td>
                    <td className="p-3">{a.authorName}</td>
                    <td className={`p-3 ${a.status === "Rascunho" && ("text-orange-400")} ${a.status === "Publicado" && ("text-green-400")} ${a.status === "Arquivado" && ("text-red-400")}`}><span className={`${a.status === "Rascunho" && ("bg-amber-100")} ${a.status === "Publicado" && ("bg-green-100")} ${a.status === "Arquivado" && ("bg-red-100")} p-1 rounded-sm`}>{a.status}</span></td>
                    <td className="p-3">{a.createdAt ? new Date(a.createdAt).toLocaleString('pt-BR') : '-'}</td>

                    <td className="p-3 flex gap-3"> 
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
                    <Trash2 width={15} height={15} />
                    </button>
                    </>
                                      
                    )}
                    </td>
                    </tr>
                    ))}
                    </tbody>
        </table>
    )
}