export function generateSecureId(prefix = "") {
  let rnd = "";
  if (typeof window !== "undefined" && window.crypto) {
    if (window.crypto.randomUUID) {
      rnd = window.crypto.randomUUID().split("-")[0];
    } else if (window.crypto.getRandomValues) {
      const arr = new Uint8Array(4);
      window.crypto.getRandomValues(arr);
      rnd = Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
    }
  }
  if (!rnd) {
    rnd = Math.random().toString(36).slice(2, 8);
  }
  const id = `${Date.now().toString(36)}-${rnd}`;
  return prefix ? `${prefix}-${id}` : id;
}
