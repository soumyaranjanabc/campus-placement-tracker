# ☸️ Kubernetes Deployment Guide (Oracle Cloud Always Free)

An alternative to [DEPLOYMENT.md](./DEPLOYMENT.md)'s Render/Vercel path —
this one runs everything on real Kubernetes, on infrastructure that's
genuinely free forever (not a trial), which is why it doubles as a solid
portfolio piece.

**Why this is worth doing for a portfolio:** it's real Kubernetes (k3s is a
CNCF-certified, fully conformant Kubernetes distribution — not a toy),
touching Deployments, Services, Ingress, ConfigMaps, Secrets, Jobs, HPA, and
a proper CI/CD pipeline that builds images and rolls out updates
automatically. That's a materially stronger resume line than "I clicked
deploy on Render."

**The honest tradeoff versus DEPLOYMENT.md:** more moving parts, more to
learn, and Oracle's signup requires a credit card for identity verification
(you are not charged on Always Free resources — this is Oracle's standard
anti-abuse check, not a hidden cost, but worth knowing upfront).

---

## Architecture

```
Internet
   │
   ▼
Oracle Cloud VM (Ampere A1, Always Free) — public IP
   │
   ▼
nginx-ingress  ──/api──▶  backend Service ──▶ backend Pods (2x, Express API)
   │                                                  │
   └──/────────▶ frontend Service ──▶ frontend Pods    ▼
                  (2x, nginx serving                Neon Postgres (cloud)
                   the React build)
```

Single domain, single ingress, path-based routing — `/api/*` goes to the
backend, everything else goes to the frontend. This also means no CORS
issues in production (same-origin), though the CORS config from Phase 6
stays in place as a sane default for local/direct access.

---

## 0. Prerequisites

- A GitHub repo with this project pushed (see DEPLOYMENT.md §1 if you
  haven't done this yet)
- An Oracle Cloud account ([signup.oracle.com/cloud-free-trial](https://signup.oracle.com/cloud-free-trial))
  — requires a card for verification, Always Free resources are never billed
- Your Neon `DATABASE_URL` from earlier phases
- Comfort with a terminal and SSH

---

## 1. Provision your Always Free VM

Oracle's Always Free tier gives you **4 Ampere A1 OCPUs + 24GB RAM total**,
usable as up to 4 VMs or (simplest for this project) **one single VM** with
all of it — plenty for a two-service app plus k3s's own overhead.

1. Oracle Cloud Console → **Compute** → **Instances** → **Create Instance**.
2. **Image**: Canonical Ubuntu 22.04 (or newer). **Shape**: click "Change
   shape" → Ampere → `VM.Standard.A1.Flex` → set **4 OCPUs / 24GB memory**.
3. Add your SSH public key (or let Oracle generate a key pair for you —
   download it if so).
4. Under **Networking**, make sure "Assign a public IPv4 address" is checked.
5. Create. Note the **public IP** once it's running.
6. **Open the firewall** — Oracle's default security list blocks inbound
   traffic by default. Go to the VM's subnet → **Security Lists** → default
   list → **Add Ingress Rules**: allow TCP `22` (SSH), `80` (HTTP), `443`
   (HTTPS), and `6443` (Kubernetes API) from `0.0.0.0/0`.

## 2. Install k3s on the VM

SSH in and run the official one-line installer:

```bash
ssh ubuntu@<your-vm-public-ip>
curl -sfL https://get.k3s.io | sh -
```

That's it — k3s bootstraps a single-node cluster (control plane + worker
combined) with Traefik as its default ingress controller. We'll swap in
nginx-ingress for portability with the manifests in this repo (works
identically on any cluster, not just k3s).

Check it's up:

```bash
sudo k3s kubectl get nodes
```

## 3. Get your kubeconfig onto your own machine

```bash
# On the VM:
sudo cat /etc/rancher/k3s/k3s.yaml
```

Copy that output to `~/.kube/config` on your own machine, then **replace**
`127.0.0.1` in the `server:` line with your VM's public IP. Test it:

```bash
kubectl get nodes
```

## 4. Install nginx-ingress and cert-manager

```bash
# nginx-ingress
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/cloud/deploy.yaml

# cert-manager (for automatic Let's Encrypt HTTPS)
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/latest/download/cert-manager.yaml
```

Give both a minute, then confirm:

```bash
kubectl get pods -n ingress-nginx
kubectl get pods -n cert-manager
```

> If you'd rather skip TLS/cert-manager for now and just get it running over
> plain HTTP first, that's fine — remove the `tls:` block and the
> `cert-manager.io/cluster-issuer` annotation from `k8s/ingress.yaml`, and
> skip `k8s/cert-manager-issuer.yaml` entirely. Add HTTPS later once
> everything else works.

## 5. Point a domain at your VM

You need a real domain (or subdomain) for Ingress + Let's Encrypt to work
(Let's Encrypt won't issue certs for bare IPs). Any registrar works —
create an **A record** pointing your domain/subdomain at your VM's public IP.

## 6. Customize the manifests for your setup

In the files under `k8s/`, replace:
- `YOUR_GITHUB_USERNAME` (in `backend-deployment.yaml` and
  `frontend-deployment.yaml`) with your actual GitHub username/org — this
  must match the lowercase image names the CI workflow pushes to GHCR
- `your-domain.example.com` (in `ingress.yaml`) with your real domain
- `your-email@example.com` (in `cert-manager-issuer.yaml`) with your email
- `CLIENT_URL` in `backend-configmap.yaml` → `https://your-domain.example.com`

Commit these changes.

## 7. Create the database secret

Don't commit real secrets — create it directly on the cluster:

```bash
kubectl create namespace campus-placement-tracker

kubectl create secret generic backend-secret \
  --namespace campus-placement-tracker \
  --from-literal=DATABASE_URL='<your-neon-connection-string>' \
  --from-literal=JWT_SECRET="$(openssl rand -hex 32)" \
  --from-literal=GMAIL_USER='youraddress@gmail.com' \
  --from-literal=GMAIL_APP_PASSWORD='your16charapppassword'
```

## 8. Set up GitHub Actions secrets

**Settings → Secrets and variables → Actions:**

| Type | Name | Value |
|---|---|---|
| Secret | `KUBE_CONFIG` | `cat ~/.kube/config \| base64 -w0` (paste the output) |
| Variable | `VITE_API_URL` | `https://your-domain.example.com/api` |

GHCR image pushes use the built-in `GITHUB_TOKEN` — no separate registry
login needed. By default, packages pushed to GHCR from a repo are private;
either make them public (package settings on GitHub → Change visibility) or
create a `kubectl create secret docker-registry` image-pull secret and
reference it in the deployments — public is simpler for a portfolio project.

## 9. First deploy

Push to `main`. Watch the **Actions** tab — `k8s-deploy.yml` builds both
images, pushes them to GHCR, applies the manifests, runs the migration Job,
and waits for a healthy rollout.

Once it's green:

```bash
kubectl get pods -n campus-placement-tracker
kubectl get ingress -n campus-placement-tracker
```

Visit `https://your-domain.example.com` — you should see the landing page.

## 10. Seed the database

```bash
cd server
DATABASE_URL="<your-neon-connection-string>" node src/seed.js
```

(Same seed script as local dev — creates demo accounts, companies, drives,
quizzes, the Kaggle import, everything from earlier phases.)

---

## Why this genuinely stays "online forever"

Unlike Render's free tier, **Oracle Cloud's Always Free resources don't
spin down and don't expire** — they're a persistent allocation as long as
your account stays active (light periodic usage keeps it from being
reclaimed for inactivity; running a live app easily covers that). No
keep-alive workaround needed here, unlike the Render path.

---

## Day-2 operations

- **Every push to `main`** rebuilds both images and rolls the cluster
  forward automatically — real continuous deployment.
- **Rolling updates**: `kubectl set image` triggers a rolling restart with
  zero downtime (2 replicas each for backend/frontend) — one pod updates
  while the other keeps serving traffic.
- **Scaling**: the backend HPA (`k8s/backend-hpa.yaml`) auto-scales 2-4 pods
  on CPU load. Requires the `metrics-server` add-on — k3s doesn't bundle it
  by default:
  ```bash
  kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
  ```
- **Logs**: `kubectl logs -f deployment/backend -n campus-placement-tracker`
- **Manual rollback**: `kubectl rollout undo deployment/backend -n campus-placement-tracker`
- **New schema migration**: run `npx prisma migrate dev --name <description>`
  locally and commit it as usual (see DEPLOYMENT.md §0) — the next push
  automatically runs it via the migration Job before the rollout completes.

---

## Troubleshooting

- **Pods stuck in `ImagePullBackOff`** — either the image name doesn't match
  what you pushed (check the `YOUR_GITHUB_USERNAME` substitution in step 6),
  or the GHCR package is private and the cluster has no pull credentials
  (see step 8's note on package visibility).
- **`kubectl` times out connecting** — check the security list rule for port
  `6443` from step 1, and confirm you replaced `127.0.0.1` with the real
  public IP in your kubeconfig.
- **Ingress returns a default backend / 404 for everything** — confirm
  `kubectl get pods -n ingress-nginx` shows a running controller, and that
  your Ingress's `ingressClassName: nginx` matches what got installed.
- **Certificate stuck in `Pending`** — `kubectl describe certificate -n campus-placement-tracker`
  and `kubectl describe challenge -A` will show why the ACME HTTP-01
  challenge is failing — almost always DNS not pointing at the VM yet, or
  port 80 not reachable.
- **HPA shows `<unknown>` for targets** — metrics-server isn't installed;
  see "Day-2 operations" above.
- **Migration Job fails** — `kubectl logs job/db-migrate-<sha> -n campus-placement-tracker`.
  Most commonly this means `server/prisma/migrations/` was never committed —
  see DEPLOYMENT.md §0.
- **Backend pods crash-loop with a database connection error** — as of the
  latest backend code, `src/index.js` retries the DB connection 5 times
  with a short delay before giving up, so a real cold-start (Neon waking
  up) should self-heal. A persistent crash-loop past that almost always
  means `backend-secret`'s `DATABASE_URL` is wrong — check with
  `kubectl logs deployment/backend -n campus-placement-tracker`, which now
  prints a clear message rather than a raw Prisma stack trace.
