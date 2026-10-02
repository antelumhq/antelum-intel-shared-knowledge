# Client environment runbook

How Antelum sets up and hands over the cloud side of a client project. The rule underneath: **the client owns every account; Antelum is a guest with named, removable access.**

## 1. Accounts the client creates

The client creates each account in their own company name and with their own company e-mail, then invites Antelum. Antelum never opens accounts on the client's behalf and never holds the owner login.

| Need | Typical account | Antelum's access |
| --- | --- | --- |
| Domain and DNS | Their registrar, or Cloudflare | Member with DNS rights on the one zone |
| Hosting | Cloudflare (Workers, R2, D1) | Member scoped to the project |
| Data | Their cloud account (Google Cloud, Azure, AWS) or a managed Postgres | A project-level role, never organisation admin |
| Code | A private GitHub repository, theirs or under `antelumhq` | Collaborator; ownership moves to them at handover if they want it |
| E-mail sending | Cloudflare Email Routing on their domain | Through the Worker binding only |

## 2. Secrets

- Secrets live only in the platform's secret store (`wrangler secret`, the cloud's secret manager). Never in code, chat, e-mail, tickets or memory files.
- The client types or pastes secrets themselves where possible. When Antelum must set one, it is shared once through a one-time secret link and the message is deleted.
- Every secret is listed (name, where it lives, who can rotate it) in the handover note, never its value.

## 3. Baseline before go-live

- [ ] Two-factor authentication on every account that holds the project.
- [ ] Access is by named people, no shared logins. A list of who has what is in the handover note.
- [ ] Backups: data stores have automatic backups and one restore has been tested.
- [ ] Billing alerts are set at a level the client chose, and the expected monthly cost is written down.
- [ ] Logs are on for the Worker or service, kept for at least 7 days.
- [ ] DNS: existing MX and SPF records are kept when anything moves, or mail breaks.
- [ ] Infrastructure that will be rebuilt or repeated is in Terraform (`terraform-skill`, `terraform-style-guide`); one-off settings are written in the runbook instead.

## 4. Handover

The client receives: the list of accounts and who has access, the secret names and where they live, how to deploy, how to restore, the monthly cost, and how to remove Antelum's access. Removing Antelum is tested once while Antelum is still around to help.

## Provider notes

- **Cloudflare** is the default for sites and light APIs (see `kits/client-site/DECISIONS.md`). Tools: the Cloudflare connectors and `workers-best-practices`.
- **Google Cloud, Azure, AWS**: used when the client already runs there. Add a provider page to this folder the first time a client needs one, written from that real setup.
