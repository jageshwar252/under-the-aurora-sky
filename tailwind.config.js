/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Great Vibes"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Manrope"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        christmas: {
          night: '#050814',
          pine: '#10241b',
          berry: '#b3122a',
          rose: '#ff4d6d',
          blush: '#ffccd5',
          gold: '#ffd36e',
          cream: '#fff5e4',
        },
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        snowFall: {
          '0%': { transform: 'translateY(-10vh) translateX(0px)', opacity: '0' },
          '10%': { opacity: '0.8' },
          '90%': { opacity: '0.6' },
          '100%': { transform: 'translateY(110vh) translateX(30px)', opacity: '0' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 18px rgba(255, 211, 110, 0.25)' },
          '50%': { boxShadow: '0 0 32px rgba(255, 110, 140, 0.55)' },
        },
      },
      animation: {
        floatSlow: 'floatSlow 4s ease-in-out infinite',
        snowFall: 'snowFall linear infinite',
        pulseGlow: 'pulseGlow 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
