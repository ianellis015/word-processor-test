/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  // Toggle dark mode by adding/removing the `dark` class on <html>.
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        // Used for the app chrome (toolbar, sidebar, etc.)
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        // Soft shadow used for the document "page".
        page: '0 1px 3px rgba(0, 0, 0, 0.08), 0 8px 24px rgba(0, 0, 0, 0.08)',
      },
    },
  },
  plugins: [],
};
