const OWNER_KEY = (roomId: string) => `quizz:owner:${roomId}`;
const GUEST_KEY = (roomId: string) => `quizz:guest:${roomId}`;

export function saveOwnerSecret(roomId: string, secret: string) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(OWNER_KEY(roomId), secret);
}

export function getOwnerSecret(roomId: string): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(OWNER_KEY(roomId));
}

export function saveGuestId(roomId: string, guestId: string) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(GUEST_KEY(roomId), guestId);
}

export function getGuestId(roomId: string): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(GUEST_KEY(roomId));
}

export function clearGuestId(roomId: string) {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(GUEST_KEY(roomId));
}
