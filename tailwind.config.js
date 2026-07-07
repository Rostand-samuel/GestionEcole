import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            colors: {
                bordeaux: {
                    50: '#fdf3f5',
                    100: '#fbe4e8',
                    200: '#f7ccd5',
                    300: '#f0a8b9',
                    400: '#e57a95',
                    500: '#d55075',
                    600: '#bf345b',
                    700: '#9f2445', // typical bordeaux
                    800: '#84223e',
                    900: '#702038',
                    950: '#3e0e1b',
                },
            },
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
        },
    },

    plugins: [forms],
};
