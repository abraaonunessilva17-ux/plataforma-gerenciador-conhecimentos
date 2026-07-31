//Esse componente é só para a tabela de categorias.
import Button from '../components/Button';
import { Trash2, Pencil } from 'lucide-react';

type Category = {
   id: number,
   name: string,
   parent_id: number
} //Tipamos os campos de categorias, isso será usado para requisitarmos da pg 'pai', a lista de categorias do banco.

type TabelaProps = {
    categorias: Category[]; //Isso requisita da pg 'pai' o estado com a lista de categorias para renderizar aqui.
    abrirFormEditar: (category: Category) => void; //Pediremos da pg 'pai' também a função que abre o form de editar categorias.
    abrirPopupExcluir: (category: Category) => void; //Pediremos da pg 'pai' também a função que abre o popup de excluir categorias.
}

export default function TabelaCategoria({categorias, abrirFormEditar, abrirPopupExcluir}: TabelaProps) {
    return(
       <table className="md:w-150 lg:w-full border-2 border-gray-300">{/*Deixa a tabela com mais largura.*/} 
            <thead className="border-b">
                <tr className="bg-gray-200">
                    <th className="text-left p-3">ID</th>
                    <th>Nome</th>
                    <th>Parent_id</th>
                    <th>Ações</th>
                </tr>
            </thead>

            <tbody>
                {categorias.map((c) => (
                    <tr key={c.id} className="border-b">
                        <td className="p-3">{c.id}</td>
                        <td className="p-3 text-center">{c.name}</td>
                        <td className="p-3 text-center">{c.parent_id}</td>
                        <td className="p-3 flex justify-center gap-3">
                            <Button className="border-2 border-gray-300 p-1.5 rounded-sm cursor-pointer" onClick={() => {abrirFormEditar(c)}}><Pencil width={17} height={16} /></Button>

                            <Button className="bg-red-600 text-white p-2 rounded-sm drop-shadow-xl cursor-pointer" onClick={() => {abrirPopupExcluir(c)}}><Trash2 width={17} height={16} /></Button>
                        </td>
                    </tr>
                ))}
            </tbody>
       </table>
    )
}