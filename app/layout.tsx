import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata={title:'EcoQA Lab | Laboratório de qualidade',description:'Pratique QA em um inventário fictício de emissões: testes, bugs, API REST e regressão.'};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="pt-BR"><body>{children}</body></html>}
