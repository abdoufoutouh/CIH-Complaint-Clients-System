import AuthLayout from '../components/layout/AuthLayout.jsx';
import LoginForm from '../components/feautures/auth/components/LoginForm.jsx';
import { useEffect } from 'react';

export default function Login() {
  useEffect(() => {
    document.title = 'Connexion - CIH';
  }, []);
  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  );
} 