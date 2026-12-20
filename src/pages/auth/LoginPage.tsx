import React, { useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import AuthShell from '../../components/layout/AuthShell';
import TextField from '../../components/ui/TextField';
import { Alert, Spinner } from '../../components/ui/Feedback';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState<string>('cliente@entradasya.com');
  const [password, setPassword] = useState<string>('Client1234!');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isExpired = searchParams.get('expired') === 'true';

  const redirectByRole = (role: string, targetPath?: string) => {
    if (targetPath && targetPath !== '/login') {
      navigate(targetPath, { replace: true });
      return;
    }
    if (role === 'organizador') {
      navigate('/organizer/events', { replace: true });
    } else if (role === 'portero') {
      navigate('/checkin', { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const loggedUser = await login({ email: email.trim(), password });
      const targetFrom = (location.state as any)?.from?.pathname || (location.state as any)?.from;
      redirectByRole(loggedUser.role, targetFrom);
    } catch (err: any) {
      console.error('Login error:', err);
      const serverMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Correo electrónico o contraseña incorrectos.';
      setErrorMessage(serverMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMessage(null);
  };

  const demoAccounts = [
    { label: 'Cliente', email: 'cliente@entradasya.com', pass: 'Client1234!' },
    { label: 'Organizador', email: 'organizador@entradasya.com', pass: 'Org1234!' },
    { label: 'Portero', email: 'portero@entradasya.com', pass: 'Port1234!' },
  ];

  return (
    <AuthShell
      title="Inicia sesión"
      subtitle="Accede a tu cuenta para comprar entradas, ver tus boletos o gestionar accesos."
      footer={
        <p className="text-sm text-muted-foreground">
          ¿Todavía no tienes cuenta?{' '}
          <Link to="/register" className="font-bold text-brand hover:underline">
            Regístrate
          </Link>
        </p>
      }
    >
      <div className="space-y-4">
        {isExpired && <Alert tone="warning">Tu sesión expiró. Vuelve a ingresar para continuar.</Alert>}
        {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate={false}>
          <TextField
            label="Correo electrónico"
            icon={Mail}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="usuario@ejemplo.com"
          />
          <TextField
            label="Contraseña"
            icon={Lock}
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Tu contraseña"
          />
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            {isSubmitting ? (
              <Spinner label="Ingresando" />
            ) : (
              <>
                Ingresar
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        <div className="rounded-[14px] bg-canvas p-4">
          <p className="text-[13px] font-semibold text-muted-foreground">Cuentas demo para probar cada rol</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {demoAccounts.map((account) => (
              <button
                key={account.label}
                type="button"
                onClick={() => handleFillDemo(account.email, account.pass)}
                aria-pressed={email === account.email}
                className={`h-9 rounded-full border text-[13px] font-bold transition-colors ${
                  email === account.email
                    ? 'border-foreground bg-foreground text-white'
                    : 'border-line bg-surface text-foreground hover:border-foreground'
                }`}
              >
                {account.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </AuthShell>
  );
};

export default LoginPage;
