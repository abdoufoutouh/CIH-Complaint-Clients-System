/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'Inter', 'sans-serif'],
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 0px rgba(0, 200, 83, 0.0)' },
          '50%': { boxShadow: '0 0 20px rgba(0, 200, 83, 0.25)' },
        },
        gradientShift: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        float: {
          '0%': { transform: 'translateY(0px)' },
          '100%': { transform: 'translateY(12px)' },
        },
      },
      animation: {
        'fade-in-up': 'fadeInUp 500ms ease-out both',
        'glow-pulse': 'glowPulse 2000ms ease-in-out infinite',
        'gradient-shift': 'gradientShift 6s ease infinite',
        'float': 'float 8s ease-in-out infinite alternate',
      },
    },
  },
  plugins: [],
} 