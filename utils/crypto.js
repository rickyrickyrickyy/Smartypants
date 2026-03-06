/**
 * Password and reset-code hashing using Web Crypto API (PBKDF2).
 * No external dependencies. Hashes are stored, never plaintext.
 */

const DFCrypto = {
  async hashPassword(password, salt = crypto.getRandomValues(new Uint8Array(16))) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const bits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt,
        iterations: 310000,
        hash: 'SHA-256',
      },
      keyMaterial,
      256
    );
    const saltHex = Array.from(salt)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    const hashHex = Array.from(new Uint8Array(bits))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return saltHex + '$' + hashHex;
  },

  async verifyPassword(password, storedHash) {
    const [saltHex, hashHex] = storedHash.split('$');
    if (!saltHex || !hashHex) return false;
    const salt = new Uint8Array(saltHex.match(/.{2}/g).map((h) => parseInt(h, 16)));
    const computed = await this.hashPassword(password, salt);
    return computed === storedHash;
  },

  /** Generate a reset code like TIGER-3849-MOON */
  generateResetCode() {
    const words = [
      'TIGER', 'MOON', 'STAR', 'BEAR', 'WAVE', 'FIRE', 'SNOW', 'LAKE',
      'BIRD', 'TREE', 'ROCK', 'DUST', 'WIND', 'COLD', 'GOLD', 'SAND',
    ];
    const a = words[Math.floor(Math.random() * words.length)];
    const b = words[Math.floor(Math.random() * words.length)];
    const num = Math.floor(1000 + Math.random() * 9000);
    return `${a}-${num}-${b}`;
  },

  async hashResetCode(code) {
    return this.hashPassword(code.trim().toUpperCase());
  },

  async verifyResetCode(input, storedHash) {
    return this.verifyPassword(input.trim().toUpperCase(), storedHash);
  },
};

window.DFCrypto = DFCrypto;
