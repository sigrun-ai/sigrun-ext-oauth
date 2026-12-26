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
import { arr, bool, lit, obj, opt, str, union } from "@earendil-works/pi-schema";
const nonEmpty = str({ minLength: 1 });
const fieldMap = obj({
    subject: nonEmpty,
    username: opt(nonEmpty),
    name: opt(nonEmpty),
    email: opt(nonEmpty),
    emailVerified: opt(nonEmpty),
    groups: opt(nonEmpty),
}, { title: "Userinfo fields" });
const policy = obj({
    autoProvision: opt(bool()),
    allowedGroups: opt(arr(nonEmpty)),
    allowedDomains: opt(arr(nonEmpty)),
}, { title: "Provisioning policy", open: true });
const provider = obj({
    id: str({ pattern: "^[a-z0-9][a-z0-9._-]*$" }),
    kind: union([lit("oidc"), lit("oauth2")], {
        default: "oidc",
    }),
    label: nonEmpty,
    icon: opt(nonEmpty),
    clientId: nonEmpty,
    clientSecret: opt(str({
        writeOnly: true,
        title: "Client secret",
        description: "Stored in the extension secrets store, never in the settings file.",
    })),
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
}, {
    "x-sigrun-key": "id",
    "x-sigrun-summary": ["label", "kind"],
    // OPEN: policyOf() reads an OLD settings file's flat autoProvision /
    // allowedGroups / allowedDomains straight off the entry, so unknown keys
    // must survive validation.
    open: true,
});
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
function asJsonSchema(schema) {
    return schema;
}
export const OAUTH_SETTINGS_SCHEMA = (obj({
    providers: arr(provider, {
        description: "Login providers (OIDC or OAuth 2), keyed by id.",
    }),
}, { open: true }));
