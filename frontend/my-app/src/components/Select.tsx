'use client'

type SelectProps = {
   value: string,
   onChange: (e:React.ChangeEvent<HTMLSelectElement>) => void //Isso faz com que select exija da página 'pai' a função de evento que dispara o select.
   children: React.ReactNode //Isso faz com que select exija da página 'pai' o conteúdo interno que são as 'options'.
   className?: string //Isso é caso queiramos passar um css adicional da página 'pai' para o select sem vir aqui no geral.
}

export default function Select({value, onChange, children, className}: SelectProps) {
    return(
        <select value={value} onChange={onChange} className={`${className} flex h-10 w-52 bg-white border-2 border-gray-300 rounded-lg`}>
           {children} 
        </select>
    )
}