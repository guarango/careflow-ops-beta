// Resolves the family portal identity from the authenticated app user's email.
// The portal identity must always be derived here, never from client-supplied values.

export async function resolvePortalUser(base44, email) {
  if (!email) return null;
  const result = await base44.asServiceRole.entities.PortalUser.filter(
    { email: String(email) },
    { limit: 5 }
  );
  const list = Array.isArray(result) ? result : (result?.items || []);
  const normalized = String(email).toLowerCase();
  const record = list.find(
    (r) => String(r.email || '').toLowerCase() === normalized && r.is_active !== false
  );
  if (!record) return null;
  return {
    id: record.id,
    full_name: record.full_name,
    email: record.email,
    portal_role: record.portal_role,
    relationship: record.relationship,
    client_id: record.client_id,
    client_name: record.client_name,
    access_level: record.access_level,
    messaging_enabled: record.messaging_enabled !== false,
  };
}