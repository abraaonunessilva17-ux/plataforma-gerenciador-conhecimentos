'use client'
type TextareaProps = {
    value: string;
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    className?: string
}

export default function Textarea({value, onChange, className}: TextareaProps) {
    return(
        <>
        <textarea value={value} onChange={onChange} className={`${className} border-2 border-[#2F4DF7] rounded-lg focus:bg-gray-300 p-1`}/>
        </>
    )
}