import crypto from 'node:crypto';

const ID_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I

function randomChars(length) {
  let out = '';
  for (let i = 0; i < length; i++) out += ID_CHARS[crypto.randomInt(ID_CHARS.length)];
  return out;
}

export const makeOrderId = () => `GR-${randomChars(8)}`;
export const makeTrackingNumber = () => `GRX${randomChars(10)}`;