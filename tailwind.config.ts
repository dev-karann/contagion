import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    screens: {
      xs: '380px',
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        // Contagion Primary Colors
        primary: 'var(--primary)',
        secondary: 'var(--secondary)',

        // Contagion Named Palette
        mint: 'var(--primary)',
        flame: 'var(--flame)',
        black: '#000000',
        muted: 'var(--muted)',
        surface: 'var(--surface)',
        charcoal: 'var(--charcoal)',
        navy: 'var(--navy)',
        terracotta: 'var(--terracotta)',
        teal: 'var(--teal)',
        gold: 'var(--gold)',
        white: '#FFFFFF',
        'border-dark': 'var(--border-dark)',

        // Semantic & UI Component Aliases
        ink: {
          DEFAULT: 'var(--ink)',
          10: 'rgba(26, 42, 85, 0.1)',
          80: 'rgba(26, 42, 85, 0.8)',
        },
        yellow: {
          DEFAULT: 'var(--yellow)',
          ring: 'var(--yellow-ring)',
          ink: 'var(--yellow-ink)',
        },
        'blue-link': 'var(--teal)',
        canvas: 'var(--surface)',
        'canvas-subtle': 'var(--surface)',
        fg: {
          DEFAULT: 'var(--fg)',
          primary: 'var(--fg)',
          2: 'var(--fg-2)',
          3: 'var(--fg-3)',
        },
        'fg-primary': 'var(--fg)',
        'fg-2': 'var(--fg-2)',
        'fg-3': 'var(--fg-3)',
        dim: 'var(--dim)',
        midnight: {
          DEFAULT: 'var(--navy)',
          fg: 'var(--surface)',
          muted: 'var(--muted)',
        },
        'glass-line': 'var(--glass-line)',
        'line-1': 'var(--line)',
        'line-2': 'var(--line-2)',
        background: 'var(--bg)',
        foreground: 'var(--fg)',
      },
      backgroundImage: {
        'brand-gradient': 'var(--grad)',
      },
      fontSize: {
        '4xs': ['8.5px', { lineHeight: '1.2' }],
        '3xs': ['9.5px', { lineHeight: '1.2' }],
        '2xs': ['10.5px', { lineHeight: '1.2' }],
        'xs-plus': ['12.5px', { lineHeight: '1.4' }],
        'sm-minus': ['13.5px', { lineHeight: '1.3' }],
        'sm-plus': ['14.5px', { lineHeight: '1.5' }],
        'base-minus': ['15.5px', { lineHeight: '1.4' }],
        '2xl-minus': ['26px', { letterSpacing: '-0.035em', lineHeight: '1.1' }],
      },
      fontFamily: {
        sans: ['var(--font-poppins)', 'Poppins', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        lemon: ['var(--font-lemon)', 'sans-serif'],
        'lemon-wide': ['var(--font-lemon-wide)', 'sans-serif'],
        poppins: ['var(--font-poppins)', 'Poppins', 'sans-serif'],
      },
      borderRadius: {
        'r-m': 'var(--r-m)',
        'r-l': 'var(--r-l)',
        'r-xl': 'var(--r-xl)',
      },
      boxShadow: {
        card: 'var(--shadow)',
        'deep-glow': '0 30px 70px -30px rgba(12, 27, 63, 0.55)',
        'yellow-btn': '0 0 0 1px rgba(160, 150, 0, 0.18), 0 14px 32px -16px rgba(120, 112, 0, 0.55)',
      },
    },
  },
  plugins: [],
}

export default config
