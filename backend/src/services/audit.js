const SENSITIVE_METADATA_KEY =
  /password|passphrase|secret|authorization|cookie|credential|api[_-]?key|private[_-]?key|(?:access|refresh|csrf|session|auth)?[_-]?token|otp/i;
const REDACTED = "[REDACTED]";

module.exports = async function audit(
  c,
  user,
  action,
  type,
  id,
  metadata = {},
) {
  // Use JSON.stringify's replacer so nested objects and arrays are handled
  // without mutating caller-owned metadata. Circular references still fail
  // before the INSERT, preserving the transaction's all-or-nothing behavior.
  const serializedMetadata = JSON.stringify(metadata, (key, value) =>
    SENSITIVE_METADATA_KEY.test(key) ? REDACTED : value,
  );

  await c.query(
    "INSERT INTO audit_logs(user_id,action,entity_type,entity_id,metadata) VALUES($1,$2,$3,$4,$5)",
    [user?.id || null, action, type, id || null, serializedMetadata],
  );
};
