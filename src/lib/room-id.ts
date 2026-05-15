import { customAlphabet } from "nanoid";

const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const createCode = customAlphabet(alphabet, 6);

export function createRoomId(): string {
  return createCode();
}

export function createOwnerSecret(): string {
  return customAlphabet(
    "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
    32
  )();
}
