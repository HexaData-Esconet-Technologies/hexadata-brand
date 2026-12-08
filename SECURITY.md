# Security policy

## Reporting a vulnerability

Report privately through GitHub: <https://github.com/HexaData-Esconet-Technologies/hexadata-brand/security/advisories/new> (private vulnerability reporting), with details and reproduction steps. Please do not open public issues for vulnerabilities.
Target response: acknowledgement within 3 business days; fix or mitigation plan within 14 days for high severity. Coordinated disclosure; credit given if you wish.
The website publishes `security.txt` (RFC 9116) at `/.well-known/security.txt` under its project path, not at the domain root. If you host the manifest on your own domain, publish one there.

## Verifying a release

Every release asset carries a build provenance attestation:

```bash
gh attestation verify <file> --repo HexaData-Esconet-Technologies/hexadata-brand
```

Releases up to 2.1.4 were attested before the repository moved (historic): use `--repo atriganguly/hexadata-brand` for those.

## Supported versions

Latest major only (currently 2.x).

## Threat model (what this package defends)

| Threat                                                     | Control                                                                                          | Evidence                                     |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------- |
| Compromised/malicious CDN rebrands apps or injects content | Ed25519-signed manifest, pinned public keys, `kid` rotation                                      | `test/remote.test.ts`, `test/e2e/run.mjs`    |
| Replay of an old signed manifest                           | `revision` ≥ baseline; `expiresAt` (both signing tools require it)                               | `test/schema.test.ts`, `test/remote.test.ts` |
| Malicious values (CSS injection, spoofed text)             | Strict `#RRGGBB` only; taglines bounded + control/bidi/zero-width stripped; React text rendering | `test/schema.test.ts`                        |
| Inaccessible/off-brand update                              | Contrast guard rejects the whole manifest                                                        | `test/schema.test.ts`                        |
| DoS via large/slow/huge-key manifest                       | 16 KB streaming cap, 5 s timeout, ≤64 keys                                                       | `test/remote.test.ts`                        |
| Downgrade to http / redirect to http / URL credentials     | https-only, post-redirect check                                                                  | `test/remote.test.ts`                        |
| XSS via inline code                                        | No inline script/style, no `dangerouslySetInnerHTML`/`eval`; CSSOM-only writes                   | CSP e2e, ESLint, `verify-package`            |
| Supply-chain (install-time code)                           | No lifecycle scripts; zero runtime dependencies; lockfile; `npm ci --ignore-scripts`             | `verify-package`, CI                         |

**Out of scope:** compromise of the app itself, of your signing-key custody, or of the registry account.

## Key management and incident response

- The private key is the `HEXA_SIGNING_JWK` secret of the `signing` environment (limited to `main` and `v*` tags), with a backup in the owner's password manager; it is not held in a KMS/HSM. Never commit `*.jwk`/`*.pem` (git-ignored).
- **Rotation:** add the new key to `brand/keys.json` (second slot) and release the package, wait for apps to adopt it, then sign with the new key and later drop the old one. `build:channel` refuses to sign with a key that is not listed.
- **Suspected key compromise:** stop signing; publish a new key; ship app updates trusting only the new `kid`; bump the baseline `revision` in a package release so previously issued manifests become rollbacks; rotate hosting credentials. Because keys are pinned in app builds, revocation is **only as fast as your app release cycle**. Issued manifests expire after 120 days by default and the signer refuses more than 180 (`--expires-days` shortens it). The monthly Pages run renews the manifest and the weekly CI run fails when fewer than 60 days remain. GitHub pauses schedules in a repository with no activity for 60 days; the monthly Pages run re-enables them, and they can be re-enabled by hand under Actions.
- **Registries:** publishing is off. When switched on it uses OIDC trusted publishing (no stored tokens); keep 2FA on the registry accounts and approval on the `release` environment.
