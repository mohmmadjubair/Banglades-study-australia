'use server'

import { TOPICS, validateContact, type ContactState } from '@/lib/contact'

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const raw = {
    name: String(formData.get('name') ?? ''),
    email: String(formData.get('email') ?? ''),
    topic: String(formData.get('topic') ?? ''),
    message: String(formData.get('message') ?? ''),
  }

  if (String(formData.get('company') ?? '')) {
    return { status: 'success', values: { name: '', email: '', topic: TOPICS[0].value, message: '' } }
  }

  const errors = validateContact(raw)
  if (Object.keys(errors).length > 0) {
    return { status: 'error', errors, values: raw }
  }

  return { status: 'success', values: { name: '', email: '', topic: raw.topic, message: '' } }
}
