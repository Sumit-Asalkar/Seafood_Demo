/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ocean: {
          DEFAULT: '#087E8B',
          dark: '#06646E',
          light: '#0E9AA9',
          subtle: '#D9F1F4',
        },
        mint: {
          DEFAULT: '#E7F7F4',
          soft: '#F1FBF9',
        },
        page: '#F7FAFA',
        surface: '#FFFFFF',
        coral: {
          DEFAULT: '#FFB86B',
          dark: '#D97706',
          soft: '#FFF4E6',
        },
        ink: '#172B36',
        muted: '#64748B',
        border: '#E5EEEE',
        success: {
          DEFAULT: '#15803D',
          bg: '#ECFDF5',
          border: '#BBF7D0',
        },
        warning: {
          DEFAULT: '#B45309',
          bg: '#FFFBEB',
          border: '#FDE68A',
        },
        danger: {
          DEFAULT: '#B91C1C',
          bg: '#FEF2F2',
          border: '#FECACA',
        },
      },
      fontFamily: {
        sans: ['Manrope', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        card: '14px',
        'card-lg': '16px',
      },
      boxShadow: {
        soft: '0 2px 10px -2px rgba(23, 43, 54, 0.06), 0 1px 3px 0 rgba(23, 43, 54, 0.04)',
        card: '0 6px 20px -4px rgba(8, 126, 139, 0.08), 0 2px 6px -1px rgba(23, 43, 54, 0.04)',
      },
    },
  },
  plugins: [],
};
