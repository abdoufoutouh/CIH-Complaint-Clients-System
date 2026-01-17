import AuthLayout from '../components/layout/AuthLayout.jsx';
import SignupForm from '../components/feautures/auth/components/SignupForm.jsx';
import { useEffect } from 'react';

export default function Signup() {
  useEffect(() => {
    document.title = 'Inscription - CIH';
  }, []);
  return (
    <AuthLayout>
      <SignupForm />
    </AuthLayout>
  );
} 