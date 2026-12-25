import './globals.css';
import Nav from '@/components/Nav';
export const metadata = { title: 'PAANI ALERT' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@500;700&family=Manrope:wght@400;600;700&display=swap" />
    <Nav /><main>{children}</main></body></html>;
}
