import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  /** Contenido sobre el título (por ejemplo, un enlace para volver). */
  before?: React.ReactNode;
}

/** Encabezado de páginas operativas: título Bricolage + descripción + acciones. */
export const PageHeader: React.FC<PageHeaderProps> = ({ title, description, actions, before }) => (
  <header className="pt-6 md:pt-8">
    {before}
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-[30px] font-extrabold leading-tight tracking-[-0.02em] md:text-[38px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-[65ch] text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  </header>
);

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  body: React.ReactNode;
  action?: React.ReactNode;
  tone?: 'brand' | 'danger';
}

/** Estado vacío o de error centrado en una tarjeta. */
export const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon, title, body, action, tone = 'brand' }) => (
  <div className="card mx-auto mt-8 max-w-md p-8 text-center">
    <span
      className={`mx-auto grid h-14 w-14 place-items-center rounded-2xl ${
        tone === 'danger' ? 'bg-danger-soft text-danger' : 'bg-brand-soft text-brand'
      }`}
    >
      <Icon className="h-7 w-7" aria-hidden="true" />
    </span>
    <h2 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.02em]">{title}</h2>
    <p className="mt-2 text-muted-foreground">{body}</p>
    {action && <div className="mt-6 flex justify-center">{action}</div>}
  </div>
);

export default PageHeader;
