/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          900: '#142B4A',
          800: '#1b375d',
          700: '#234471',
        },
        brand: {
          blue: '#2563EB',
          light: '#F5F7FB',
          surface: '#FFFFFF',
          textPrimary: '#172033',
          textSecondary: '#64748B',
          success: '#16A34A',
          danger: '#DC2626',
          border: '#E2E8F0',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
