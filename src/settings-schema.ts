/**
 * The oauth extension's declared settings schema (settings rework,
 * Task 10): `providers` is an entries array keyed on `id` (its
 * clientSecret is writeOnly, so the identity is required). Each entry
 * carries `kind` (`oidc` | `oauth2`; absent still means `oidc`, with the
 * schema default materializing it on read) plus the union of both
 * kinds' fields as optional properties. The drawable subset cannot
 * express per-kind requiredness, so `resolveProviders`
 * (src/providers.ts) applies the old parser's per-kind validation after
 * the checked read — exactly the "parser warned and continued" leniency
 * the schema's fallback-to-default replaces everywhere else.
 *
 * The identity property `id` lives at the ITEM level (checkSchema's
 * `x-sigrun-key` string-type check reads only item.properties); a
 * variant branch (oneOf per kind) would hide it and the declare would
 * be rejected. This is the verified resolution of the Task 5 review's
 * variant/key-shape concern.
 */

import { arr, bool, lit, obj, opt, str, type Static, union } from "@earendil-works/pi-schema";

const nonEmpty = str({ minLength: 1 });

const fieldMap = obj(
	{
		subject: nonEmpty,
		username: opt(nonEmpty),
		name: opt(nonEmpty),
		email: opt(nonEmpty),
		emailVerified: opt(nonEmpty),
		groups: opt(nonEmpty),
	},
	{ title: "Userinfo fields" },
);

const policy = obj(
	{
		autoProvision: opt(bool()),
		allowedGroups: opt(arr(nonEmpty)),
		allowedDomains: opt(arr(nonEmpty)),
	},
	{ title: "Provisioning policy", open: true },
);

const provider = obj(
	{
		id: str({ pattern: "^[a-z0-9][a-z0-9._-]*$" }),
		kind: union([lit("oidc"), lit("oauth2")], {
			default: "oidc",
		}),
		label: nonEmpty,
		icon: opt(nonEmpty),
		clientId: nonEmpty,
		clientSecret: opt(
			str({
				writeOnly: true,
				title: "Client secret",
				description: "Stored in the extension secrets store, never in the settings file.",
			}),
		),
		// OIDC.
		issuer: opt(nonEmpty),
		scopes: opt(str({ default: "openid profile email" })),
		usernameClaim: opt(str({ default: "preferred_username" })),
		groupsClaim: opt(str({ default: "groups" })),
		// OAuth 2 (preset or explicit endpoints).
		preset: opt(union([lit("github"), lit("discord")])),
		authorizeUrl: opt(nonEmpty),
		tokenUrl: opt(nonEmpty),
		userinfoUrl: opt(nonEmpty),
		fields: opt(fieldMap),
		policy: opt(policy),
	},
	{
		"x-sigrun-key": "id",
		"x-sigrun-summary": ["label", "kind"],
		// OPEN: policyOf() reads an OLD settings file's flat autoProvision /
		// allowedGroups / allowedDomains straight off the entry, so unknown keys
		// must survive validation.
		open: true,
	},
);

/**
 * Widen a TypeBox schema to the host's structural JSON-Schema contract
 * (`SettingsJsonSchema = Readonly<Record<string, unknown>>`): TypeBox's
 * TObject carries no string index signature, but every schema it builds
 * IS a plain JSON object. The `Static` types stay on the original.
 */
/**
 * Widen a pi-schema schema to the host's structural JSON-Schema contract
 * (`SettingsJsonSchema = Readonly<Record<string, unknown>>`).
 *
 * The annotation is load-bearing for DECLARATION EMIT as well as for the host
 * contract: pi-schema brands its schemas with a private `STATIC` symbol, which
 * `tsc --declaration` cannot name in an exported const (TS4023). Naming the
 * type here gives the emitted .d.ts something it can write.
 */
function asJsonSchema<T extends object>(schema: T): T & Readonly<Record<string, unknown>> {
	return schema as T & Readonly<Record<string, unknown>>;
}

/**
 * The host contract for an exported schema.
 *
 * `tsc --declaration` cannot name pi-schema's private `STATIC` brand on an
 * exported const (TS4023), and annotating the const itself would erase the
 * schema's `Static` type at every use. So the const keeps its inferred type and
 * the emitted .d.ts names THIS alias instead.
 */
export type SettingsJsonSchema = Readonly<Record<string, unknown>>;

/**
 * The `x-sigrun-*` keywords are sigrun's own settings contract: the settings
 * form reads them, and pi-schema's `Annotations` type names none of them.
 * Merging them into that interface widens what every builder accepts, so the
 * schema below reads exactly as its JSON does — no cast, and `Static<...>`
 * keeps describing the settings object.
 */
declare module "@earendil-works/pi-schema" {
	interface Annotations<T = unknown> {
		"x-sigrun-apply"?: "live" | "restart";
		"x-sigrun-summary"?: readonly string[];
		"x-sigrun-key"?: string;
		"x-sigrun-env"?: string;
		"x-sigrun-overridable"?: boolean;
		"x-sigrun-model"?: string;
		"x-sigrun-inherit"?: boolean;
		writeOnly?: boolean;
	}
}

export const OAUTH_SETTINGS_SCHEMA = (obj({
	providers: arr(provider, {
		description: "Login providers (OIDC or OAuth 2), keyed by id.",
	}),
}, { open: true }));

export type OauthSettingsFile = Static<typeof OAUTH_SETTINGS_SCHEMA>;
export type ProviderEntry = Static<typeof provider>;
