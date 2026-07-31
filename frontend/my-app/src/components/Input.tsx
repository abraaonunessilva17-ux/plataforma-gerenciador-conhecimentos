'use client';

type InputProps = {
   label: string,
   value: string | number,
   type?: string,
   placeholder: string,
   error?: string,
   name?: string,
   required?: boolean, //Isso faz com que o componente possa ser obrigatório ou não na pg 'pai'.
   disabled?: boolean, 
   onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
   className?: string; //Caso queiramos alterar o css do componente pela pg 'pai' sem vir aqui no geral.

} //Tipamos os campos que input deverá receber da página 'pai'. OBS: A página pai é qualquer uma que terá um componente Form!

export default function Input({label, value, type, placeholder, error, onChange, name, required, disabled, className}: InputProps) {
    return(
        <>
        <label>{label}</label> {/*Tivemos que criar uma tag label separada, e o valor dinamico dela virá da pag 'pai'.*/}
        <input value={value} type={type} placeholder={placeholder} onChange={onChange} name={name} required={required} disabled={disabled} className={`${className} border-2 border-[#2F4DF7] rounded-lg focus:bg-gray-300 p-1`}/>
        

        {error && (<p className='text-red-500 text-sm'>{error}</p>)} {/*Renderização condicional de erro. Isso recebe de forma dinâmica o estado de 'erro' que virá de 'pai', se tiver erro, renderiza o mesmo.*/}
        </>
    )
}