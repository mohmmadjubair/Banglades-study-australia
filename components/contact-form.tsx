'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { submitContact } from '@/app/contact/actions'
import { TOPICS, validateContact, type ContactErrors, type ContactState, type ContactValues } from '@/lib/contact'

const inputClass =
  'min-h-11 w-full border-0 border-b bg-transparent px-0 text-base text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus-visible:outline-none aria-invalid:border-red-600 dark:aria-invalid:border-red-400'

export function ContactForm({ initialTopic }: { initialTopic: string }) {
  const topic = TOPICS.some((t) => t.value === initialTopic) ? initialTopic : TOPICS[0].value
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, {
    status: 'idle',
    values: { name: '', email: '', topic, message: '' },
  })
  const [clientErrors, setClientErrors] = useState<ContactErrors>({})
  const [messageLength, setMessageLength] = useState(0)
  const formRef = useRef<HTMLFormElement>(null)
  const statusRef = useRef<HTMLParagraphElement>(null)

  const errors = { ...state.errors, ...clientErrors }

  useEffect(() => {
    if (state.status === 'success') {
      formRef.current?.reset()
      statusRef.current?.focus()
    }
  }, [state])

  function readValues(form: HTMLFormElement): ContactValues {
    const data = new FormData(form)
    return {
      name: String(data.get('name') ?? ''),
      email: String(data.get('email') ?? ''),
      topic: String(data.get('topic') ?? ''),
      message: String(data.get('message') ?? ''),
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const found = validateContact(readValues(event.currentTarget))
    setClientErrors(found)
    if (Object.keys(found).length > 0) {
      event.preventDefault()
      const first = Object.keys(found)[0]
      event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
    }
  }

  function revalidate(event: React.FocusEvent<HTMLFormElement>) {
    const field = (event.target as unknown as HTMLInputElement).name as keyof ContactValues
    if (!(field in errors)) return
    const found = validateContact(readValues(event.currentTarget))
    setClientErrors((prev) => {
      const next = { ...prev }
      if (found[field]) next[field] = found[field]
      else delete next[field]
      return next
    })
  }

  return (
    <form
      ref={formRef}
      action={action}
      onSubmit={handleSubmit}
      onBlur={revalidate}
      noValidate
      className="flex flex-col gap-8"
    >
      {state.status === 'success' && (
        <p ref={statusRef} tabIndex={-1} role="status" className="border-l-2 border-accent pl-4 text-sm leading-relaxed">
          Thanks — your message passed validation and was received. A reviewer replies within 3 days.
        </p>
      )}

      <div className="grid gap-8 sm:grid-cols-2">
        <Field label="Name" name="name" error={errors.name}>
          <input
            id="name"
            name="name"
            autoComplete="name"
            defaultValue={state.values.name}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'name-error' : undefined}
            className={inputClass}
          />
        </Field>
        <Field label="Email" name="email" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            defaultValue={state.values.email}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'email-error' : undefined}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="Topic" name="topic" error={errors.topic}>
        <select
          id="topic"
          name="topic"
          defaultValue={state.values.topic}
          aria-invalid={errors.topic ? true : undefined}
          aria-describedby={errors.topic ? 'topic-error' : undefined}
          className={`${inputClass} appearance-none`}
        >
          {TOPICS.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </Field>

      <Field
        label="Message"
        name="message"
        error={errors.message}
        hint={<span className="tabular-nums">{`${messageLength} / 2000`}</span>}
      >
        <textarea
          id="message"
          name="message"
          rows={5}
          maxLength={2000}
          defaultValue={state.values.message}
          onChange={(e) => setMessageLength(e.target.value.length)}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? 'message-error' : undefined}
          placeholder="Your course, intake and question — or the figure you think is outdated, with a link."
          className={`${inputClass} resize-y py-2 leading-relaxed`}
        />
      </Field>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center rounded-full bg-foreground px-6 text-sm font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-50"
        >
          {pending ? 'Sending…' : 'Send message'}
        </button>
        <p className="text-xs text-muted-foreground">We only use your email to reply.</p>
      </div>
    </form>
  )
}

function Field({
  label,
  name,
  error,
  hint,
  children,
}: {
  label: string
  name: string
  error?: string
  hint?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between">
        <label htmlFor={name} className="eyebrow">
          {label}
        </label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
      {error && (
        <p id={`${name}-error`} className="text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
