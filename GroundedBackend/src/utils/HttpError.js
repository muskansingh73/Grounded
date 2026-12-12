// An error we throw on purpose. `status` is the HTTP code, `fields` maps a
// form field to its message (so the website can show it next to the input).
export class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}