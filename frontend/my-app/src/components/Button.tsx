'use client'

type ButtonProps = {
    children: React.ReactNode;
    type?: "button" | "submit";
    onClick?: () => void;
    className?: string; //Caso queiramos adicionar css ao botão pela pg 'pai', sem vir aqui no geral.
    disabled?: boolean
}

export default function Button({children, type, onClick, className}: ButtonProps) {
    return(
        <button type={type} onClick={onClick} className={className}>
           {children}
        </button>
    )
}