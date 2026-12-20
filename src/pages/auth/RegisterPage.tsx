import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, User, ArrowRight, CheckCircle2 } from 'lucide-react';
import AuthShell from '../../components/layout/AuthShell';
import TextField from '../../components/ui/TextField';
import { Alert, Spinner } from '../../components/ui/Feedback';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Password requirements calculation
  const hasMinLength = password.length >= 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isPasswordValid = hasMinLength && hasUpperCase && hasNumber;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPasswordValid) {
      setErrorMessage('La contraseña debe tener al menos 8 caracteres, una mayúscula y un número.');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      navigate('/', { replace: true });
    } catch (err: any) {
      console.error('Registration error:', err);
      const serverMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Error al crear la cuenta. Verifica que el correo no esté ya registrado.';
      setErrorMessage(serverMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const requirements = [
    { ok: hasMinLength, label: 'Al menos 8 caracteres' },
    { ok: hasUpperCase, label: 'Una letra mayúscula' },
    { ok: hasNumber, label: 'Un número' },
  ];

  return (
    <AuthShell
      title="Crea tu cuenta"
      subtitle="Regístrate en segundos para asegurar tus entradas a los mejores eventos en vivo."
      footer={
        <p className="text-sm text-muted-foreground">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-bold text-brand hover:underline">
            Inicia sesión
          </Link>
        </p>
      }
    >
      <div className="space-y-4">
        {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <TextField
            label="Nombre completo"
            icon={User}
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Juan Pérez"
          />
          <TextField
            label="Correo electrónico"
            icon={Mail}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
          />
          <div>
            <TextField
              label="Contraseña"
              icon={Lock}
              type="password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              aria-describedby="password-reqs"
            />
            <ul id="password-reqs" className="mt-2.5 flex flex-wrap gap-2" aria-label="Requisitos de la contraseña">
              {requirements.map((req) => (
                <li
                  key={req.label}
                  className={`chip h-7 px-2.5 text-xs transition-colors ${
                    req.ok ? 'bg-success-soft text-success-deep' : 'bg-canvas text-muted-foreground'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {req.label}
                  <span className="sr-only">{req.ok ? '(cumplido)' : '(pendiente)'}</span>
                </li>
              ))}
            </ul>
          </div>

          <button type="submit" disabled={isSubmitting || !isPasswordValid} className="btn-primary w-full">
            {isSubmitting ? (
              <Spinner label="Creando cuenta" />
            ) : (
              <>
                Crear cuenta gratis
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      </div>
    </AuthShell>
  );
};

export default RegisterPage;
