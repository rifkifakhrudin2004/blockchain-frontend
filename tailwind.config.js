/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    // Untuk Next.js 13+ dengan app directory
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/context/**/*.{js,ts,jsx,tsx,mdx}',
    
    // Alternatif: scan semua file di src
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    
    // Jika menggunakan pages directory
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}