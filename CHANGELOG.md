# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.2] - 2026-12-26

### Changed

- The `provider` schema stays OPEN: `policyOf()` reads an old settings file's flat `autoProvision` / `allowedGroups` / `allowedDomains` straight off the entry, so unknown keys must survive validation.
- Every schema is built with pi-schema instead of TypeBox. pi-durable 1.5.0 dropped TypeBox for its own library, and 1.12.0's tool and published-hook contracts are typed through `JsonSchema` and validated with pi-schema's `compile`, so the host no longer carries a compatible TypeBox copy. No behaviour change: objects stay open, and the emitted JSON Schema keeps the same shape apart from pi-schema's own rendering of a literal union (`{ enum }` where TypeBox wrote an `anyOf` of consts). `typebox` is no longer a dependency.

## [0.2.1] - 2026-12-26

### Changed

- pi-durable 1.12.0, pi-ai 1.12.0 and chord 1.12.0, with the declared peers moved to `~1.12.0` and the dev pins to `1.12.0` — the shape a 1.12.0 host requires, since its loader quarantines an extension whose declared peer excludes the running host and treats pi-durable as an EXACT host module.
- The dev toolchain moves with the family: TypeScript 7.1.2 and vitest 5.1.2.

## [0.1.3] - 2026-11-08
- CI: grant actions: read to the release workflow (the release-test skip lookup). No code change.

## [0.1.2] - 2026-11-07

## [0.2.0] - 2026-11-09

### Changed

- Login providers are declared as a JSON Schema (entries array with a
  `kind` variant; absent `kind` still means `oidc`) via
  `host.settings.declare` and edited as generated forms on the extension's
  settings page. Client secrets move from the legacy `<id>.clientSecret`
  store keys to `providers/<id>/clientSecret` (migrated automatically at
  factory time). Raises the `@sigrun/sigrun` peer floor to the
  settings-rework core.
- peer pi-durable/pi-ai/chord ~1.5.0 (requires sigrun 0.11.0).

## [0.1.1] - 2026-10-27
### Changed

- Re-released through CI trusted publishing; this version carries SLSA
  provenance. No functional change from 0.1.0.

## [Unreleased]

## [0.1.0] - 2026-10-24
### Added
- OIDC login providers with discovery, authorization code, PKCE S256, nonce, and issuer/audience/expiry/JWKS-signature validation.
- OAuth 2 explicit endpoints and field-path mapping, plus GitHub and Discord presets.
- Per-provider settings validation, scoped client-secret reads, and provisioning-policy contributions.
