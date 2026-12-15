import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { resolvePortalUser } from '../../shared/portalIdentity.ts';

// Posts a family portal message. Sender identity and the client the message
// belongs to are derived from the verified portal user, never from the caller.

const MAX_BODY = 5000;

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = await req.json().catch(() => ({}));
    const messageBody = typeof payload.body === 'string' ? payload.body.trim() : '';
    if (!messageBody) return Response.json({ error: 'Message body is required' }, { status: 400 });
    if (messageBody.length > MAX_BODY) return Response.json({ error: 'Message is too long' }, { status: 400 });

    const portalUser = await resolvePortalUser(base44, user.email);
    if (!portalUser) return Response.json({ error: 'Not authorized for the family portal' }, { status: 403 });
    if (!portalUser.messaging_enabled) {
      return Response.json({ error: 'Messaging is disabled for this portal account' }, { status: 403 });
    }

    const subject = typeof payload.subject === 'string' ? payload.subject.trim().slice(0, 200) : '';
    const threadSubject = typeof payload.thread_subject === 'string' && payload.thread_subject.trim()
      ? payload.thread_subject.trim().slice(0, 200)
      : subject;
    const threadId = typeof payload.thread_id === 'string' && payload.thread_id
      ? payload.thread_id.slice(0, 100)
      : `thread-${Date.now()}`;

    const created = await base44.entities.PortalMessage.create({
      thread_id: threadId,
      thread_subject: threadSubject,
      client_id: portalUser.client_id,
      client_name: portalUser.client_name,
      subject: subject || threadSubject,
      sender_id: portalUser.id,
      sender_name: portalUser.full_name,
      sender_type: 'Portal User',
      recipient_name: 'Program Supervisor',
      body: messageBody,
      sent_at: new Date().toISOString(),
      is_read: false,
    });

    return Response.json({ success: true, message: created });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}