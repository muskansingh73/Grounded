/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F6F1E3',
        paper: '#EFE6D2',
        beige: '#E4D6B8',
        beigeDark: '#D3BF95',
        espresso: '#34241A',
        roast: '#5C3A26',
        roastLight: '#8A5A38',
        olive: '#6E7A45',
        oliveDark: '#4B5730',
        oliveLight: '#A8AE79',
        line: 'rgba(52, 36, 26, 0.14)',
      },
      fontFamily: {
        display: ['"Fraunces"', '"Iowan Old Style"', 'serif'],
        body: ['"Work Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      maxWidth: {
        wrap: '1180px',
      },
      boxShadow: {
        soft: '0 18px 40px rgba(52, 36, 26, 0.14)',
      },
      borderRadius: {
        organic: '62% 38% 55% 45% / 45% 55% 45% 55%',
      },
      keyframes: {
        blobMorph: {
          '0%, 100%': { borderRadius: '62% 38% 55% 45% / 45% 55% 45% 55%' },
          '50%': { borderRadius: '45% 55% 40% 60% / 55% 40% 60% 40%' },
                  fadeDown: {
          '0%': { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        },
        steamRise: {
          '0%': { opacity: '0', transform: 'translateY(14px) scale(0.9)' },
          '25%': { opacity: '0.65' },
          '70%': { opacity: '0.3' },
          '100%': { opacity: '0', transform: 'translateY(-26px) scale(1.05)' },
        },
        beanFloat: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        beanFall: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(10%)' },
        },
        beanTumble: {
          '0%': { transform: 'translateX(-14px) rotate(0deg)' },
          '50%': { transform: 'translateX(14px) rotate(180deg)' },
          '100%': { transform: 'translateX(-14px) rotate(360deg)' },
        },
      },
      animation: {
        blobMorph: 'blobMorph 14s ease-in-out infinite',
        steamRise: 'steamRise 3.6s ease-in-out infinite',
        beanFloat: 'beanFloat 6s ease-in-out infinite',
        fadeDown: 'fadeDown 0.2s ease-out',
        
      },
    },
  },
  plugins: [],
}
