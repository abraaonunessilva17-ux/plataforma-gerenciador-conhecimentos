//Esse é o componente do modal que abre para editar um artigo ou categoria.
'use client'

type ModalProps = {
    isOpen: boolean; //Estado que sabe se o modal deve ser aberto ou não, recebe valores 'true' ou 'false'.
    onClose: () => void; //Recebe a função que fecha o modal.
    children: React.ReactNode; //Para inserir o conteúdo do modal, que será o formulário.
    title?: string; //Opcional, se tiver um título.
    className?: string;
}


export default function Modal({isOpen, onClose, children, title, className}: ModalProps) {
    if(!isOpen) { //Se o estado 'isOpen' for false, ou seja, se o modal não está aberto..
        return null; //Isso impede o modal de ser aberto.
    }

    return(
        <div className="z-100 fixed inset-0 bg-black/40 flex items-center justify-center">
            <div className={`flex flex-col gap-4 justify-center items-center h-auto bg-white border-3 border-[#2f4df7] rounded-lg p-5 ${className ?? "w-100 md:w-120 lg:w-155"}`}>
                {children} {/*Aqui em children ficará o conteúdo que a página 'pai' vai mandar, que é o formulário. */}
                
            </div>
        </div>
    )
}