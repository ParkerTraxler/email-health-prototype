/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    './node_modules/@tremor/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {},
  },
  // Tremor components pick color names from JS props (e.g. `color="emerald"`),
  // so Tailwind's static scanner can't see those class names in our source —
  // they must be safelisted to survive purging.
  safelist: [
    {
      pattern:
        /^(bg|text|border|ring|fill|stroke)-(emerald|amber|red|orange|gray|slate|blue|yellow)-(50|100|200|300|400|500|600|700|800|900)$/,
      variants: ['hover'],
    },
  ],
  plugins: [],
}

