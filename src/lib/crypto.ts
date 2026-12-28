import {
  createHash,
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

function getQrSigningSecret(): string {
  const secret = process.env.QR_SIGNING_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "QR_SIGNING_SECRET manquant ou trop court dans les variables d’environnement."
    );
  }
  return secret;
}

export function hashSecret(secret: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(secret, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifySecret(secret: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derived = scryptSync(secret, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return timingSafeEqual(keyBuf, derived);
}

export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function signTicketCode(code: string): string {
  const cleanCode = code.trim().toUpperCase();
  const payload = Buffer.from(cleanCode, "utf8").toString("base64url");
  const sig = createHmac("sha256", getQrSigningSecret())
    .update(`EFD1.${payload}`)
    .digest("base64url")
    .slice(0, 22);
  return `EFD1.${payload}.${sig}`;
}

export function verifyQrPayload(rawInput: string): {
  code: string;
  signed: boolean;
  validSignature: boolean;
} {
  const trimmed = rawInput.trim();
  if (trimmed.startsWith("EFD1.")) {
    const parts = trimmed.split(".");
    if (parts.length !== 3 || !parts[1] || !parts[2]) {
      return { code: trimmed.toUpperCase(), signed: true, validSignature: false };
    }
    const [, payload, providedSig] = parts;
    const expectedSig = createHmac("sha256", getQrSigningSecret())
      .update(`EFD1.${payload}`)
      .digest("base64url")
      .slice(0, 22);

    const bufA = Buffer.from(providedSig, "utf8");
    const bufB = Buffer.from(expectedSig, "utf8");
    const sigMatches =
      bufA.length === bufB.length && timingSafeEqual(bufA, bufB);

    let decoded = "";
    try {
      decoded = Buffer.from(payload, "base64url").toString("utf8").trim().toUpperCase();
    } catch {
      return { code: trimmed.toUpperCase(), signed: true, validSignature: false };
    }

    return {
      code: decoded,
      signed: true,
      validSignature: sigMatches && decoded.length > 0,
    };
  }

  return {
    code: trimmed.toUpperCase(),
    signed: false,
    validSignature: true,
  };
}

export function generateUniqueCode(prefix: string): string {
  const num = 1000 + (randomBytes(2).readUInt16BE(0) % 9000);
  const suffix = randomBytes(2).toString("hex").toUpperCase();
  return `${prefix}-${num}${suffix.slice(0, 2)}`;
}
