import React from 'react';
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';

/** Indicador de carga circular. Hereda el color del texto. */
export const Spinner: React.FC<{ className?: string; label?: string }> = ({ className = 'h-5 w-5', label }) => (
  <span
    role={label ? 'status' : undefined}
    aria-label={label}
    className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
  />
);

type Tone = 'danger' | 'warning' | 'success' | 'info';

const TONES: Record<Tone, { box: string; icon: React.ElementType }> = {
  danger: { box: 'bg-danger-soft text-danger', icon: AlertCircle },
  warning: { box: 'bg-warning-soft text-warning-deep', icon: TriangleAlert },
  success: { box: 'bg-success-soft text-success-deep', icon: CheckCircle2 },
  info: { box: 'bg-canvas text-foreground', icon: Info },
};

interface AlertProps {
  tone?: Tone;
  title?: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

/** Mensaje en línea con tono de estado (DESIGN.md › Estados). */
export const Alert: React.FC<AlertProps> = ({ tone = 'info', title, children, action, className = '' }) => {
  const { box, icon: Icon } = TONES[tone];
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={`flex flex-col gap-3 rounded-[14px] p-4 sm:flex-row sm:items-start ${box} ${className}`}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="flex-1 text-sm">
        {title && <p className="font-bold">{title}</p>}
        {children && <div className={title ? 'mt-0.5 opacity-90' : 'font-medium'}>{children}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
