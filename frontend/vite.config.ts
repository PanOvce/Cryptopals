import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

function watchRust(): Plugin {
  return {
    name: 'watch-rust',
    apply: 'serve',
    configureServer(server) {
      const root = server.config.root
      const crates = resolve(root, '../crates')
      const manifest = resolve(root, '../Cargo.toml')
      server.watcher.add([crates, manifest])

      let timer: NodeJS.Timeout | undefined
      let building = false
      let pending = false

      function rebuild() {
        if (building) {
          pending = true
          return
        }

        building = true
        const build = spawn('npm', ['run', 'predev'], { cwd: root, stdio: 'inherit' })
        build.on('error', error => server.config.logger.error(error.message))
        build.on('close', code => {
          building = false
          if (pending) {
            pending = false
            rebuild()
          } else if (code === 0) {
            // Generated files are ignored so Vite never reloads a partial build.
            server.moduleGraph.invalidateAll()
            server.ws.send({ type: 'full-reload' })
          }
        })
      }

      server.watcher.on('all', (event, file) => {
        if (!['add', 'change', 'unlink'].includes(event)) return
        if (file !== manifest && !(file.startsWith(crates + '/') &&
          (file.endsWith('.rs') || file.endsWith('/Cargo.toml')))) return
        clearTimeout(timer)
        timer = setTimeout(rebuild, 150)
      })
      server.httpServer?.once('close', () => clearTimeout(timer))
    },
  }
}

export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/Cryptopals/' : '/',
  plugins: [react(), watchRust()],
  server: {
    watch: { ignored: ['**/src/wasm-pkg/**'] },
  },
}))
