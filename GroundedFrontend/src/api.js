// // The one place the website talks to the server.
// // The sign-in cookie is sent automatically because requests go to the same
// // address as the website (Vite forwards /api and /uploads to the server).
// export class ApiError extends Error {
//   constructor(status, message, fields) {
//     super(message);
//     this.status = status;
//     this.fields = fields || {};
//   }
// }

// async function request(method, url, { json, form } = {}) {
//   const init = { method, credentials: 'same-origin', headers: {} };
//   if (json !== undefined) {
//     init.headers['Content-Type'] = 'application/json';
//     init.body = JSON.stringify(json);
//   }
//   if (form) init.body = form; // the browser sets the multipart header itself

//   let res;
//   try {
//     res = await fetch(url, init);
//   } catch {
//     throw new ApiError(0, 'Cannot reach the server. Is it running? (npm start in the server folder)');
//   }

//   const isJson = (res.headers.get('content-type') || '').includes('application/json');
//   const data = isJson ? await res.json().catch(() => null) : null;

//   // The Vite proxy answers with a plain 5xx page when the server is switched off.
//   if (!res.ok && !isJson && res.status >= 500) {
//     throw new ApiError(res.status, 'Cannot reach the server. Is it running? (npm start in the server folder)');
//   }
//   if (!res.ok) {
//     throw new ApiError(res.status, data?.error?.message || 'Something went wrong. Please try again.', data?.error?.fields);
//   }
//   return data;
// }

// export const api = {
//   get: (url) => request('GET', url),
//   post: (url, json) => request('POST', url, { json }),
//   patch: (url, json) => request('PATCH', url, { json }),
//   put: (url, json) => request('PUT', url, { json }),
//   delete: (url) => request('DELETE', url),
//   upload: (url, form) => request('POST', url, { form }),
// };



const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

// The one place the website talks to the server.
export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

async function request(method, url, { json, form } = {}) {
  const init = {
    method,
    credentials: 'include',
    headers: {},
  };

  if (json !== undefined) {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(json);
  }

  if (form) init.body = form;

  let res;

  try {
    res = await fetch(`${API_URL}${url}`, init);
  } catch {
    throw new ApiError(
      0,
      'Cannot reach the server. Please check your internet connection or backend.'
    );
  }

  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  const data = isJson ? await res.json().catch(() => null) : null;

  if (!res.ok && !isJson && res.status >= 500) {
    throw new ApiError(res.status, 'Cannot reach the server.');
  }

  if (!res.ok) {
    throw new ApiError(
      res.status,
      data?.error?.message || 'Something went wrong. Please try again.',
      data?.error?.fields
    );
  }

  return data;
}

export const api = {
  get: (url) => request('GET', url),
  post: (url, json) => request('POST', url, { json }),
  patch: (url, json) => request('PATCH', url, { json }),
  put: (url, json) => request('PUT', url, { json }),
  delete: (url) => request('DELETE', url),
  upload: (url, form) => request('POST', url, { form }),
};
