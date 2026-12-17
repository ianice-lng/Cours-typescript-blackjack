import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

const deriveKey = (password: string, salt: Buffer): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, (err, key) => {
      if(err) {
        reject(err)
      } else {
        resolve(key)
      }
    })
  })
}

/**
 * Hache un mot de passe avec scrypt et un sel aléatoire.
 *
 * @param password - Mot de passe en clair.
 * @returns Le sel et le hash, au format `sel:hash` en hexadécimal.
 */
export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16)
  const key = await deriveKey(password, salt)
  return `${salt.toString('hex')}:${key.toString('hex')}`
}

/**
 * Vérifie un mot de passe contre un hash produit par {@link hashPassword}.
 *
 * @param password - Mot de passe en clair.
 * @param storedHash - Hash enregistré, au format `sel:hash`.
 * @returns `true` si le mot de passe correspond.
 */
export const verifyPassword = async (password: string, storedHash: string): Promise<boolean> => {
  const [salt, hash] = storedHash.split(':')
  if(salt === undefined || hash === undefined) {
    return false
  }
  const key = await deriveKey(password, Buffer.from(salt, 'hex'))
  const expected = Buffer.from(hash, 'hex')
  return key.length === expected.length && timingSafeEqual(key, expected)
}

export const createToken = (): string => {
  return randomBytes(32).toString('base64url')
}

export const hashToken = (token: string): string => {
  return createHash('sha256').update(token).digest('hex')
}
