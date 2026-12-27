import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/panel/LoginForm';
import { hasSession } from '@/lib/auth/session';

export const metadata = { title: 'Logowanie' };

export default async function LoginPage() {
  if (await hasSession()) redirect('/panel');
  return <LoginForm />;
}
