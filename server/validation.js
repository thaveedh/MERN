import { STATUSES } from '../shared/statuses.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function validateApplication(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Send an application as a JSON object.');
  }
  const field = (key, label, max, required = true) => {
    const value = body[key] ?? '';
    if (typeof value !== 'string' || value.trim().length > max || (required && !value.trim())) {
      throw new HttpError(400, required
        ? `${label} must be between 1 and ${max} characters.`
        : `${label} must be text with at most ${max} characters.`);
    }
    return value.trim();
  };
  const company = field('company', 'Company', 80);
  const role = field('role', 'Role', 100);
  const notes = field('notes', 'Notes', 400, false);
  if (!STATUSES.includes(body.status)) {
    throw new HttpError(400, 'Choose a valid status.');
  }
  return { company, role, notes, status: body.status };
}

export function validateId(id) {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new HttpError(400, 'Invalid application ID.');
  return id;
}
