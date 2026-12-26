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
import { type Static } from "@earendil-works/pi-schema";
declare const provider: import("@earendil-works/pi-schema").Schema<{
    id: string;
    kind: "oauth2" | "oidc";
    label: string;
    icon?: string | undefined;
    clientId: string;
    clientSecret?: string | undefined;
    issuer?: string | undefined;
    scopes?: string | undefined;
    usernameClaim?: string | undefined;
    groupsClaim?: string | undefined;
    preset?: "discord" | "github" | undefined;
    authorizeUrl?: string | undefined;
    tokenUrl?: string | undefined;
    userinfoUrl?: string | undefined;
    fields?: {
        subject: string;
        username?: string | undefined;
        name?: string | undefined;
        email?: string | undefined;
        emailVerified?: string | undefined;
        groups?: string | undefined;
    } | undefined;
    policy?: {
        autoProvision?: boolean | undefined;
        allowedGroups?: string[] | undefined;
        allowedDomains?: string[] | undefined;
    } | undefined;
}>;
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
export declare const OAUTH_SETTINGS_SCHEMA: import("@earendil-works/pi-schema").Schema<{
    providers: {
        id: string;
        kind: "oauth2" | "oidc";
        label: string;
        icon?: string | undefined;
        clientId: string;
        clientSecret?: string | undefined;
        issuer?: string | undefined;
        scopes?: string | undefined;
        usernameClaim?: string | undefined;
        groupsClaim?: string | undefined;
        preset?: "discord" | "github" | undefined;
        authorizeUrl?: string | undefined;
        tokenUrl?: string | undefined;
        userinfoUrl?: string | undefined;
        fields?: {
            subject: string;
            username?: string | undefined;
            name?: string | undefined;
            email?: string | undefined;
            emailVerified?: string | undefined;
            groups?: string | undefined;
        } | undefined;
        policy?: {
            autoProvision?: boolean | undefined;
            allowedGroups?: string[] | undefined;
            allowedDomains?: string[] | undefined;
        } | undefined;
    }[];
}>;
export type OauthSettingsFile = Static<typeof OAUTH_SETTINGS_SCHEMA>;
export type ProviderEntry = Static<typeof provider>;
export {};
