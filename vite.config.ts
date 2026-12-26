import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative paths, so the same build works in a GitHub Pages subfolder and on its own domain.
export default defineConfig({ base: './', plugins: [react()] });
