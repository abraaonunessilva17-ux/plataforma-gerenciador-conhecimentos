//Esse componente serve para nos dar mais ferramentas na edição do formulário de adicionar e editar artigos.
'use client'
import {useEffect, useState} from 'react';
import {useEditor, EditorContent} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Heading from '@tiptap/extension-heading';
import Underline from '@tiptap/extension-underline';

type TipTapEditorProps = {
  value: string;
  onChange: (content: string) => void;
};

export default function TipTapEditor({
    value, onChange
}: TipTapEditorProps) {

    const [, forceUpdate] = useState(0);

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
            heading: false,
            }),//Pacote básico que inclui negrito, itálico, llistas, etc.
            Heading.configure({
            levels: [1, 2, 3],
            }),
            Underline,
        ],
        content: value, //Conteúdo opcional

        onUpdate: ({ editor }) => {
        onChange(editor.getHTML()); },

      onTransaction: () => {
      forceUpdate(prev => prev + 1);
      },
    })

    useEffect(() => { //Necessário para que o conteúdo do artigo preencha o form de edição.
    if (!editor) return;

    if (editor.getHTML() !== value) {
        editor.commands.setContent(value);
    }
    }, [value, editor]);
  
   return(
    <div>
       {/*O componente que renderiza a área de digitação visual.*/}

       <button className={`border-2 border-gray-400 rounded-lg px-4 py-1 hover:bg-black hover:text-white ${editor?.isActive("bold") ? "bg-black text-white" : ""}`} type="button" onClick={() => editor?.chain().focus().toggleBold().run()}>N</button>

       <button className={`italic border-2 border-gray-400 rounded-lg px-4 py-1 hover:bg-black hover:text-white ${editor?.isActive("italic") ? "bg-black text-white" : ""}`} type="button" onClick={() => editor?.chain().focus().toggleItalic().run()}>Itálico</button>

       <button className={`border-2 border-gray-400 rounded-lg px-4 py-1 hover:bg-black hover:text-white ${editor?.isActive("underline") ? "bg-black text-white" : ""}`} type="button" onClick={() => editor?.chain().focus().toggleUnderline().run()}>Sublinhado</button>

       <button className={`border-2 border-gray-400 rounded-lg px-4 py-1 hover:bg-black hover:text-white ${editor?.isActive("heading", {level: 1}) ? "bg-black text-white" : ""}`} type="button" onClick={() =>
       editor?.chain().focus().toggleHeading({ level: 1 }).run()}>H1</button>

       <button className={`border-2 border-gray-400 rounded-lg px-4 py-1 hover:bg-black hover:text-white ${editor?.isActive("heading", {level: 2}) ? "bg-black text-white" : ""}`} type="button" onClick={() =>
       editor?.chain().focus().toggleHeading({ level: 2 }).run()}>H2</button>

       <button className={`border-2 border-gray-400 rounded-lg px-4 py-1 hover:bg-black hover:text-white ${editor?.isActive("heading", {level: 3}) ? "bg-black text-white" : ""}`} type="button" onClick={() =>
       editor?.chain().focus().toggleHeading({ level: 3 }).run()}>H3</button>

       <button className={`border-2 border-gray-400 rounded-lg px-4 py-1 hover:bg-black hover:text-white ${editor?.isActive("bulletList") ? "bg-black text-white" : ""}`} type="button" onClick={() => editor?.chain().focus().toggleBulletList().run()}>Lista</button>

       <button className={`border-2 border-gray-400 rounded-lg px-4 py-1 hover:bg-black hover:text-white ${editor?.isActive("orderedList") ? "bg-black text-white" : ""}`} type="button" onClick={() => editor?.chain().focus().toggleOrderedList().run()}>Lista numerada</button>

       <button className={`border-2 border-gray-400 rounded-lg px-4 py-1 hover:bg-black hover:text-white ${editor?.isActive("blockquote") ? "bg-black text-white" : ""}`} type="button" onClick={() => editor?.chain().focus().toggleBlockquote().run()}>❝</button>

       <button type="button" className={`border-2 border-gray-400 rounded-lg px-4 py-1 hover:bg-black hover:text-white ${editor?.isActive("code") ? "bg-black text-white" : ""}`} onClick={() => editor?.chain().focus().toggleCode().run()}>{"</>"}</button>

       <button type="button" className="border-2 border-gray-400 rounded-lg px-4 py-1 hover:bg-black hover:text-white disabled:opacity-50 disabled:cursor-not-allowed" onClick={() => editor?.chain().focus().undo().run()}>↶</button>

       <button type="button" className="border-2 border-gray-400 rounded-lg px-4 py-1 hover:bg-black hover:text-white disabled:opacity-50 disabled:cursor-not-allowed" onClick={() => editor?.chain().focus().redo().run()}>↷</button>

       <EditorContent editor={editor} className="min-h-[200px] border rounded-lg p-3 bg-gray-200 outline-none prose max-w-none tiptap" />
    </div>
   )
}

/*
StarterKit.configure({
            heading: false,
            }),//Pacote básico que inclui negrito, itálico, llistas, etc.
            Heading.configure({
            levels: [1, 2, 3],
            }),
            Underline,
*/