//Esse arquivo abriga somente o conteúdo das páginas dentro da pasta 'pgs-autenticar'. Criamos esse arquivo pois precisamos que as páginas que não precisam de login para serem acessadas (register, login) não tenham o layout (menu, sidebar, footer) das páginas para os usuários logados.

import { ReactNode } from "react";

type AuthLayoutProps = {
    children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
    return <>{children}</>;
}