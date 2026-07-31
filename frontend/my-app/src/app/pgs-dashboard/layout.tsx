//Esse arquivo abriga somente o componente 'Layout.tsx' das páginas que vão ser mostradas para todos os 'logados'. Criamos esse arquivo pois queremos que as únicas páginas que tenham acesso ao layout com (menu, sidebar, footer) sejam as páginas que são acessadas somente por usuários logados.

import Layout from "@/components/Layout";
import { ReactNode } from "react";

type DashboardLayoutProps = {
    children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
    return <Layout>{children}</Layout>;
}