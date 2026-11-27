# EngineeringProject

## Ubuntu Server / Tailscale Funnel

Install Docker Engine and the Docker Compose plugin on the server. Make the
repository available there once (for example with `git clone` or `git pull`),
then run from the repository root:

```sh
docker compose up -d --build
```

No `.env` file needs to be created or copied. Compose builds the services
from the repository and uses defaults: frontend on port `3000`, backend on
`8080`, OTP on `8081`, Redis on `6379`, and Redis Insight on `5540`. Only the
frontend is exposed to the LAN; backend, OTP, Redis, and Redis Insight are
bound to the server's loopback interface.

Point Tailscale Funnel at the frontend's local port `3000`. The browser loads
the frontend from the Funnel hostname and sends API calls to the same host at
`/api`; Nginx forwards those calls privately to the backend over the Compose
network. The Funnel hostname is therefore not needed in the production
frontend configuration.

Compose variables can be overridden in the server shell without an env file,
for example:

```sh
WEB_PORT=8088 JAVA_MX=6G docker compose up -d --build
```

For local development only, `VITE_ALLOWED_HOSTS` in `vite.config.ts` can
allow a Tailscale hostname when exposing the Vite dev server. Set it in the
shell when starting Vite, for example
`VITE_ALLOWED_HOSTS=your-host.ts.net npm run dev`. It does not configure
production Nginx. The map uses OpenStreetMap tiles; the local Mapbox key is
not required by the current production build.

### OTP image build
 `docker build -f ./otp/Dockerfile -t otp_trojmiasto ./otp`

### OtpPassthrough
`docker build -f ./src/backend\OtpPassthrough/Dockerfile -t otp_passthrough ./src/backend/OtpPassthrough`

### Redis Insight
 http://localhost:5540
 Add Database -> Then "127.0.0.1" must be changed for "redis" in the URL