import colors from 'tailwindcss/colors';

/** @type {import('tailwindcss').Config} */
export default {
  // No dark-mode toggle exists in this app; without pinning this to 'class',
  // Tailwind's default 'media' strategy activates Tremor's dark: variants
  // whenever the OS/browser prefers a dark color scheme.
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    './node_modules/@tremor/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      // Tremor components render literal classes like "bg-tremor-background" /
      // "rounded-tremor-default" — without these theme keys defined, those
      // classes are unknown utilities and silently produce no styling at all
      // (flat/square/borderless cards, invisible focus rings, etc.).
      colors: {
        tremor: {
          brand: {
            faint: colors.violet[50],
            muted: colors.violet[200],
            subtle: colors.violet[400],
            DEFAULT: colors.violet[600],
            emphasis: colors.violet[700],
            inverted: colors.white,
          },
          background: {
            muted: colors.gray[50],
            subtle: colors.gray[100],
            DEFAULT: colors.white,
            emphasis: colors.gray[700],
          },
          border: {
            DEFAULT: colors.gray[300],
          },
          ring: {
            DEFAULT: colors.gray[300],
          },
          content: {
            subtle: colors.gray[400],
            DEFAULT: colors.gray[500],
            emphasis: colors.gray[700],
            strong: colors.gray[900],
            inverted: colors.white,
          },
        },
        'dark-tremor': {
          brand: {
            faint: '#2e1f4d',
            muted: colors.violet[900],
            subtle: colors.violet[700],
            DEFAULT: colors.violet[500],
            emphasis: colors.violet[400],
            inverted: colors.violet[950],
          },
          background: {
            muted: '#131018',
            subtle: colors.gray[800],
            DEFAULT: colors.gray[900],
            emphasis: colors.gray[300],
          },
          border: { DEFAULT: colors.gray[700] },
          ring: { DEFAULT: colors.gray[700] },
          content: {
            // Lighter than a naive gray-500/600 "subtle" mapping — those mid
            // grays have poor contrast against a near-black background.
            subtle: colors.gray[400],
            DEFAULT: colors.gray[300],
            emphasis: colors.gray[200],
            strong: colors.gray[50],
            inverted: colors.gray[950],
          },
        },
      },
      borderRadius: {
        'tremor-small': '0.5rem',
        'tremor-default': '0.75rem',
        'tremor-full': '9999px',
      },
      boxShadow: {
        'tremor-input': '0 1px 2px 0 rgb(0, 0, 0, 0.05)',
        'tremor-card':
          '0 2px 4px -1px rgb(0, 0, 0, 0.06), 0 6px 12px -2px rgb(0, 0, 0, 0.06)',
        'tremor-dropdown':
          '0 4px 6px -1px rgb(0, 0, 0, 0.1), 0 2px 4px -2px rgb(0, 0, 0, 0.1)',
      },
      fontSize: {
        'tremor-label': ['0.75rem'],
        'tremor-default': ['0.875rem', { lineHeight: '1.25rem' }],
        'tremor-title': ['1.125rem', { lineHeight: '1.75rem' }],
        'tremor-metric': ['1.875rem', { lineHeight: '2.25rem' }],
      },
    },
  },
  // Tremor components pick color names from JS props (e.g. `color="emerald"`),
  // so Tailwind's static scanner can't see those class names in our source —
  // they must be safelisted to survive purging.
  safelist: [
    {
      pattern:
        /^(bg|text|border|ring|fill|stroke)-(emerald|amber|red|orange|gray|slate|blue|yellow|violet)-(50|100|200|300|400|500|600|700|800|900)$/,
      variants: ['hover'],
    },
  ],
  plugins: [],
}

