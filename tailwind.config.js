import daisyui from 'daisyui';

// Palet admin = palet halaman user (frontend/src/app/globals.css): kanvas abu kebiruan, aksen indigo.
// Skala "emerald" sengaja dipetakan ke indigo: banyak view lama memakai emerald sebagai warna merek,
// jadi semua tombol/tautan/angka ikut warna merek tanpa mengubah fungsi halaman.
const brand = {
  50: '#eef0fc',
  100: '#e6e8fa',
  200: '#cdd1f5',
  300: '#a3abf8',
  400: '#8b95f5',
  500: '#5d69dc',
  600: '#4350c8',
  700: '#3640a8',
  800: '#2b3386',
  900: '#232a6b',
  950: '#161a45',
};

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['selector', '[data-theme="studio-dark"], .dark'],
  content: [
    "./resources/**/*.blade.php",
    "./resources/**/*.js",
    "./resources/**/*.vue",
  ],
  theme: {
    extend: {
      colors: { emerald: brand },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        "studio-light": {
          "primary": "#4350c8",
          "primary-content": "#ffffff",
          "secondary": "#3640a8",
          "secondary-content": "#ffffff",
          "accent": "#4350c8",
          "accent-content": "#ffffff",
          "neutral": "#151a30",
          "neutral-content": "#ffffff",
          "base-100": "#ffffff",
          "base-200": "#f4f5f9",
          "base-300": "#dadde8",
          "base-content": "#151a30",
          "info": "#4350c8",
          "success": "#1d7a4f",
          "success-content": "#ffffff",
          "warning": "#d48806",
          "warning-content": "#1f1500",
          "error": "#c0392b",
          "error-content": "#ffffff",
        },
      },
      {
        "studio-dark": {
          "primary": "#8b95f5",
          "primary-content": "#0f1120",
          "secondary": "#a3abf8",
          "secondary-content": "#0f1120",
          "accent": "#8b95f5",
          "accent-content": "#0f1120",
          "neutral": "#2c3152",
          "neutral-content": "#eef0fa",
          "base-100": "#181b2e",
          "base-200": "#0f1120",
          "base-300": "#2c3152",
          "base-content": "#eef0fa",
          "info": "#8b95f5",
          "success": "#5fd39a",
          "success-content": "#0b1f15",
          "warning": "#f0c46b",
          "warning-content": "#1f1500",
          "error": "#ff8a80",
          "error-content": "#2a0b08",
        },
      },
    ],
    logs: false,
  },
}
