/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  prefix: 'tw-',
  theme: {extend: {
    fontFamily: {sans: ['IBM Plex Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'], head: ['Space Grotesk', 'Arial', 'sans-serif']},
    colors: {
      primary: 'var(--color-primary)',
      'primary-foreground': 'var(--primary-foreground)',
      'primary-hover': 'var(--color-primary-hover)',
      secondary: 'var(--color-secondary)',
      'secondary-foreground': 'var(--secondary-foreground)',
      'secondary-hover': 'var(--secondary-hover)',
      destructive: 'var(--color-danger)',
      'destructive-foreground': 'var(--destructive-foreground)',
      accent: 'var(--color-accent)',
    },
  }},
  plugins: [],
};
