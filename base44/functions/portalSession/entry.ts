import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { resolvePortalUser } from '../../shared/portalIdentity.ts';

// Returns the family portal identity for the signed-in app account.
// The identity is derived server-side from the authenticated user's email.

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ authorized: false, error: 'Unauthorized' }, { status: 401 });

    const portalUser = await resolvePortalUser(base44, user.email);
    if (!portalUser) {
      return Response.json({
        authorized: false,
        error: 'This account is not linked to a family portal user. Ask your program supervisor for a portal invite.',
      }, { status: 403 });
    }

    return Response.json({ authorized: true, portal_user: portalUser });
  } catch (error) {
    return Response.json({ authorized: false, error: error.message }, { status: 500 });
  }
}