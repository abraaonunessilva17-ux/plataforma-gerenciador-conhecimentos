//Esse componente será só para a página de Usuários.
import Button from '../components/Button';

type User = {
    id: number,
    name: string,
    email: string,
    admin: boolean
} 
//Criamos esse tipo pois receberemos da pg 'pai' a lista de usuários.

type TabelaProps = {
    usuarios: User[]; //Isso requisita da pg 'pai' o estado com a lista de usuários para renderizar aqui.
    abrirFormEditar: (usuario: User) => void; //Pediremos da pg 'pai' também a função que abre o form de editar categorias.
    abrirPopupExcluir: (usuario: User) => void; //Pediremos da pg 'pai' também a função que abre o popup de excluir categorias.
}

export default function TabelaUsuario({usuarios, abrirFormEditar, abrirPopupExcluir}: TabelaProps) {
   return(
    <table className="md:w-150 lg:w-full border-2 border-gray-300">{/*Deixa a tabela com mais largura.*/} 
        <thead className="border-b">
                <tr className="bg-gray-200">
                    <th className="text-left p-3">ID</th>
                    <th>Nome</th>
                    <th>E-mail</th>
                    <th>Tipo</th>
                    <th>Ações</th>
                </tr>
        </thead>
    
        <tbody>
                {usuarios.map((u) => (
                <tr key={u.id} className="border-b">
                    <td className="p-3">{u.id}</td>
                    <td className="p-3 text-center">{u.name}</td>
                    <td className="p-3 text-center">{u.email}</td>
                    <td className="p-3 text-center">{u.admin ? ("Admin"): ("Visitante")}</td>
                    <td className="p-3 flex justify-center gap-3">
                    <Button className="bg-red-600 hover:bg-red-400 text-white p-1.5 rounded-lg drop-shadow-xl cursor-pointer w-20" onClick={() => {abrirPopupExcluir(u)}}>Remover</Button>
    
                    <Button className="bg-green-600 hover:bg-green-400 text-white p-1.5 rounded-lg drop-shadow-xl cursor-pointer w-20" onClick={() => {abrirFormEditar(u)}}>Editar</Button>
                    </td>
                </tr>
                ))}
        </tbody>
    </table>
   )
}