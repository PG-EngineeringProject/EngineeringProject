import react from '@vitejs/plugin-react'
import {defineConfig, loadEnv} from 'vite'

export default defineConfig(({mode}) => {
    const env = loadEnv(mode, process.cwd(), "VITE_");
    const allowedHosts = env.VITE_ALLOWED_HOSTS
        ?.split(",")
        .map((host) => host.trim())
        .filter(Boolean);

    return {
        plugins: [react()],
        server: {
            port: 3000,
            warmup: {
                clientFiles: ["./src/components/*.tsx"]
            },
            proxy: {
                "/api": {
                    target: env.VITE_API_PROXY_TARGET || "http://localhost:8080",
                    changeOrigin: true,
                },
            },
            ...(allowedHosts?.length ? {allowedHosts} : {}),
        },
    };
});
