// Reminder email kill switch.
//
// Every automated reminder email in the app is sent through sendReminderEmail,
// so reminder mail can be stopped in one place. In-app notifications, push and
// SMS are unaffected — they never go through this module.
//
// Set REMINDER_EMAILS_ENABLED to true to start sending reminder emails again.

export const REMINDER_EMAILS_ENABLED = false;

export async function sendReminderEmail(base44, payload): Promise<boolean> {
  if (!REMINDER_EMAILS_ENABLED) return false;
  await base44.asServiceRole.integrations.Core.SendEmail(payload);
  return true;
}