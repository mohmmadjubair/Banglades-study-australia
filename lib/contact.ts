export const TOPICS = [
  { value: 'question', label: 'A question about studying' },
  { value: 'correction', label: 'Report an outdated figure' },
  { value: 'alerts', label: 'Alerts plan' },
  { value: 'community', label: 'Community plan / seminars' },
  { value: 'other', label: 'Something else' },
] as const

export type ContactValues = { name: string; email: string; topic: string; message: string }
export type ContactErrors = Partial<Record<keyof ContactValues, string>>
export type ContactState = {
  status: 'idle' | 'error' | 'success'
  errors?: ContactErrors
  values: ContactValues
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {}
  const name = values.name.trim()
  const email = values.email.trim()
  const message = values.message.trim()

  if (name.length < 2) errors.name = 'Enter your name (at least 2 characters).'
  else if (name.length > 80) errors.name = 'Name must be 80 characters or fewer.'

  if (!email) errors.email = 'Enter your email address.'
  else if (email.length > 254 || !EMAIL.test(email)) errors.email = 'Enter a valid email, like name@example.com.'

  if (!TOPICS.some((topic) => topic.value === values.topic)) errors.topic = 'Choose a topic.'

  if (message.length < 20) errors.message = 'Tell us a little more (at least 20 characters).'
  else if (message.length > 2000) errors.message = 'Message must be 2,000 characters or fewer.'

  return errors
}
