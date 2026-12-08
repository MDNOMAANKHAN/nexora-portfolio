-- Persist a safe, structured reason when Meta rejects a WhatsApp notification.
ALTER TABLE leads ADD COLUMN notification_error TEXT;
