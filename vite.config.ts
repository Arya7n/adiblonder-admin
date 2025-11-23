import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'


// https://vite.dev/config/
// export default defineConfig({
//    server: {
//     port: import.meta.env.VITE_PORT || 3000, 
//   },
//   plugins: [react(), tailwindcss()],
// })

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    server: {
      port: parseInt(env.VITE_PORT) || 3000, // fallback to 3000
       host: '0.0.0.0'
    },
    preview: {
      port: parseInt(env.VITE_PREVIEW_PORT) || 5000, // preview 
      host: '0.0.0.0',
      allowedHosts: ['adiblonder-admin.netscapelabs.com'],
    },
    plugins: [react(), tailwindcss()],
  };
});
