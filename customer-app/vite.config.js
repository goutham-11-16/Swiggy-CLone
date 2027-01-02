import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    // Ports 5173 and 5174 are currently occupied by existing node processes on this machine.
    // Using 5175 (with strictPort: false) ensures reliable startup on both Windows and Android Wi-Fi/USB.
    port: 5175,
    strictPort: false,
    open: false,
  },
});
