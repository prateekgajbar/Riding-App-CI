# Riding App — Microservices Backend

Ride-hailing backend built as independent Node.js/Express microservices behind
a single API gateway, backed by PostgreSQL.

## Services

| Service              | Port | Responsibility                          |
|----------------------|------|------------------------------------------|
| api-gateway          | 8080 | Single entry point, proxies to services  |
| auth-service         | 8081 | Registration, login, JWT issuing         |
| user-service         | 8082 | Rider profile data                       |
| driver-service       | 8083 | Driver profile & online/offline status   |
| ride-service         | 8084 | Ride lifecycle (request → accept → complete) |
| payment-service      | 8085 | Payment for a completed ride             |
| location-service     | 8086 | Latest known lat/lng per user            |
| notification-service | 8087 | In-app notifications                     |

All services share one PostgreSQL instance (`ridedb`) with per-service tables.

## Running locally

```bash
cp auth-service/.env.example auth-service/.env   # repeat per service, or just use docker-compose env
docker compose up --build
```

The gateway will be available at `http://localhost:8080`. Individual services
are also exposed on their own ports for direct debugging.

## Running on Kubernetes

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/secrets.yaml          # edit placeholder values first!
kubectl apply -f k8s/postgres-statefulset.yaml
kubectl apply -f k8s/gateway-configmap.yaml
kubectl apply -f k8s/
```

`k8s/secrets.yaml` ships with placeholder credentials — **change them before
applying to any shared or production cluster**, and prefer a real secret
manager (Sealed Secrets, Vault, cloud KMS) over checking secrets into git.

## Auth flow

1. `POST /api/auth/register` → creates a user with role `rider` or `driver`.
2. `POST /api/auth/login` → returns a JWT (`Authorization: Bearer <token>`).
3. Every other service validates that JWT independently using the shared
   `JWT_SECRET`.

Service-to-service calls that need to act on another user's behalf (e.g.
ride-service notifying a driver) authenticate with the `INTERNAL_SERVICE_KEY`
header `x-internal-key` instead of a user JWT.

## Known limitations / next steps

- All services share one Postgres database (simplification). A stricter
  database-per-service setup would need per-DB provisioning at startup.
- `location-service` currently only lets a user read their own location.
  Sharing a driver's live location with their matched rider (and vice versa)
  needs a proper ride-scoped grant issued by `ride-service` — not implemented
  yet.
- `payment-service` verifies the fare against `ride-service` but the actual
  charge is simulated (`src/services/paymentGateway.js`); wire up a real
  provider (Stripe/Razorpay) before going live.
- No automated tests yet.
- No message queue; inter-service notifications go over synchronous HTTP.
