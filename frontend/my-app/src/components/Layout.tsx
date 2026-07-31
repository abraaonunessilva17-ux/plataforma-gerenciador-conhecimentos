'use client'
import Header from './Header'; 
import Footer from './Footer';
import Sidebar from './Sidebar';
import { useState, ReactNode} from 'react'; //ReactNode é um tipo fornecido pelo React que representa qualquer coisa que possa ser renderizada na tela. Nesse caso iremos renderizar os 'conteúdos' em geral das páginas dentro da tag 'main'. 

type LayoutProps = { //Criamos um tipo personalizado. 
    children: ReactNode; //Isso diz: Todo componente que usar esse tipo deverá receber uma propriedade chamada 'children', e ela deve ser um 'ReactNode'. Nesse caso o componente que vai usar é o <main>.
}

export default function Layout({children} : LayoutProps) {
    const [menu, setMenu] = useState<boolean>(false); 
 
    function abrirMenu() {
       setMenu(true);

       console.log(menu);
    } //Função que vai para 'Header.tsx'.

    function fecharMenu() {
       setMenu(false);

       console.log(menu);
    } //Função que vai para 'Sidebar.tsx'.


    return(
         <div className="flex h-screen">
               <Sidebar onCloseMenu={fecharMenu} isOpen={menu}/>
            
            <div className="flex-1 flex flex-col overflow-auto">
               <Header funcaoAbrir={abrirMenu} />
                 <main className="flex-1 bg-[#E5E7EB]">
                 {children}
                 </main>
                 <Footer />
            </div>
         </div>
    )
}