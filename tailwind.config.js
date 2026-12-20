/** @type {import('tailwindcss').Config} */
// Tokens de DESIGN.md. Los valores viven como variables CSS en src/index.css
// (canal RGB) para que Tailwind pueda aplicar opacidad: bg-brand/10, etc.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Lienzo y superficies
        background: token('canvas'),
        canvas: token('canvas'),
        card: {
          DEFAULT: token('surface'),
          border: token('line'),
        },
        surface: {
          DEFAULT: token('surface'),
          elevated: token('surface-sunken'),
          sunken: token('surface-sunken'),
        },
        line: token('line'),
        // Tinta
        foreground: token('ink'),
        ink: token('ink'),
        'muted-foreground': token('ink-muted'),
        // Rojo escenario (marca)
        brand: {
          DEFAULT: token('brand'),
          hover: token('brand-deep'),
          deep: token('brand-deep'),
          dark: token('brand-deep'),
          light: token('brand'),
          soft: token('brand-soft'),
        },
        // Amarillo foco (escasez)
        spotlight: {
          DEFAULT: token('spotlight'),
          soft: token('spotlight-soft'),
        },
        // Estados
        success: {
          DEFAULT: token('success'),
          hover: token('success-deep'),
          light: token('success'),
          soft: token('success-soft'),
        },
        danger: {
          DEFAULT: token('danger'),
          hover: token('danger-deep'),
          light: token('danger'),
          soft: token('danger-soft'),
        },
        warning: {
          DEFAULT: token('warning'),
          hover: token('warning-deep'),
          light: token('warning'),
          soft: token('warning-soft'),
        },
        'sold-out': {
          DEFAULT: token('sold-out'),
          soft: token('sold-out-soft'),
        },
      },
      fontFamily: {
        sans: ['Geist', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'Geist', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace'],
      },
      // Escala tipográfica de DESIGN.md (tamaño; el interlineado se define en cada uso)
      fontSize: {
        micro: '11px',
        label: '13px',
        body: '15px',
        title: '17px',
        h4: '22px',
        h3: '26px',
        h2: '32px',
        h1: '40px',
        'display-sm': '44px',
        display: '60px',
        'display-xl': '76px',
      },
      borderRadius: {
        card: '16px',
        hero: '28px',
      },
      boxShadow: {
        raised: '0 1px 2px rgb(22 20 27 / 0.06), 0 4px 14px rgb(22 20 27 / 0.06)',
        lifted: '0 2px 4px rgb(22 20 27 / 0.06), 0 16px 40px rgb(22 20 27 / 0.12)',
      },
      maxWidth: {
        page: '1312px',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
