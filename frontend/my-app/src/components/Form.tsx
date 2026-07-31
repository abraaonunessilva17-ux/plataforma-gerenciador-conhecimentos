'use client';
type FormProps = {
    children: React.ReactNode; //Isso é porque o form requer da página 'pai' que passe no componente de form o 'conteúdo' que vai estar aninhado nele, ex: (input, select, buttom).
    onSubmit: (e: React.FormEvent<HTMLFormElement>) => void; //Isso é porque o form requer da página 'pai' que passe no componente de form o 'evento', isto é, a função que vai ativar o form, ex: {handleSubmit}.
    className?: string; //Caso queiramos adicionar css ao form diretamente na pg 'pai' sem vir aqui no geral.
}


export default function Formulario({children, onSubmit, className} : FormProps) {
  return(
    <form className={`flex flex-col gap-3 bg-white rounded-lg pr-10 pl-10 pt-3 pb-6 drop-shadow-xl ${className ?? 'w-90 md:w-100 lg:w-150'}`} onSubmit={onSubmit}> {/*O {onSubmit} pegará a função de evento 'handleSubmit'. Vinda da pg 'pai'.*/}
       {children} {/*Isso irá pegar da pg 'pai' o conteúdo que o form terá, ou seja, os input, selects, buttons.*/}
    </form>
  )
}