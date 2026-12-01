import { resolve } from 'node:path'
import { defineConfig } from 'vite'

const devCertificate = async () => {
  try {
    const { getHttpsServerOptions } = await import('office-addin-dev-certs')
    return await getHttpsServerOptions()
  } catch {
    return undefined
  }
}

export default defineConfig(async ({ command }) => ({
  base: command === 'build' ? '/excel-latex-cell/' : '/',
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      input: {
        taskpane: resolve(__dirname, 'taskpane.html')
      }
    }
  },
  server: {
    port: 3000,
    https: command === 'serve' ? await devCertificate() : undefined
  }
}))
