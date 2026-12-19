export function isValidEmail(email: string): boolean {
  if (email.length > 254 || email.includes('..') || /\s/.test(email)) {
    return false
  }

  const parts = email.split('@')
  if (parts.length !== 2) return false

  const [localPart, domain] = parts
  if (
    !localPart ||
    localPart.length > 64 ||
    localPart.startsWith('.') ||
    localPart.endsWith('.') ||
    !/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(localPart)
  ) {
    return false
  }

  if (
    !domain ||
    domain.length > 253 ||
    domain.startsWith('.') ||
    domain.endsWith('.')
  ) {
    return false
  }

  const labels = domain.split('.')
  if (labels.length < 2) return false

  for (const label of labels) {
    if (
      !label ||
      label.length > 63 ||
      label.startsWith('-') ||
      label.endsWith('-') ||
      !/^[a-zA-Z0-9-]+$/.test(label)
    ) {
      return false
    }
  }

  const tld = labels[labels.length - 1]
  return /^[a-zA-Z]{2,}$/.test(tld)
}
