import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import editionUtilities from './src/components/editions/editionUtilities.js';

export default {
  plugins: [tailwindcss(), editionUtilities(), autoprefixer()],
};