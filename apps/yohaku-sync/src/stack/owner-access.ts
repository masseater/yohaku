import { Access } from "@alchemy.run/cloudflare";
import { Effect } from "effect";

import { OWNER_POLICY_STACK, ownerStack } from "./owner-stack.ts";

/** @hime5 yohaku-sync.owner-access.session-duration */
const SESSION_DURATION = "720h";
/** @hime5 yohaku-sync.owner-access.token-lifetime */
const TOKEN_LIFETIME = "15m";
/** @hime5 yohaku-sync.owner-access.broker-callback */
const BROKER_CALLBACK = "https://credentials.masseater.dev/access-oauth/callback";

export const ownerAccess = Effect.fn("ownerAccess")(function* ownerAccess({
  id,
  name,
  host,
}: Readonly<{ id: string; name: string; host: string }>) {
  const holder = yield* ownerStack;
  const owner = yield* Access.Policy.ref("OwnerPolicy", OWNER_POLICY_STACK);
  const google = yield* Access.IdentityProvider.ref("Google", holder);
  return yield* Access.Application(id, {
    name,
    type: "self_hosted",
    domain: host,
    destinations: [{ type: "public", uri: host }],
    sessionDuration: SESSION_DURATION,
    allowedIdps: [google.identityProviderId],
    autoRedirectToIdentity: true,
    sameSiteCookieAttribute: "lax",
    httpOnlyCookieAttribute: true,
    policies: [owner],
    oauthConfiguration: {
      enabled: true,
      grant: { sessionDuration: SESSION_DURATION, accessTokenLifetime: TOKEN_LIFETIME },
      dynamicClientRegistration: {
        enabled: true,
        allowedUris: [BROKER_CALLBACK],
        allowAnyOnLocalhost: false,
        allowAnyOnLoopback: true,
      },
    },
  });
});
