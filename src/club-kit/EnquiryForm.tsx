'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Check, Copy, Mail } from 'lucide-react'

export type EnquiryTopic = {
  id: string
  label: string
  subject: string
  /** What the club would like to know, shown under the message box. */
  hint: string
}

/**
 * Composes an email in the visitor's own mail app. Nothing is sent to or stored by the website.
 */
export function EnquiryForm({
  topics,
  email,
  initialTopic,
}: {
  topics: readonly EnquiryTopic[]
  email: string
  initialTopic?: string | null
}) {
  const [topicId, setTopicId] = useState(() => topics.find((t) => t.id === initialTopic)?.id ?? topics[0].id)
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle')
  const topic = topics.find((t) => t.id === topicId) ?? topics[0]

  useEffect(() => {
    if (copied !== 'done') return
    const timer = setTimeout(() => setCopied('idle'), 2500)
    return () => clearTimeout(timer)
  }, [copied])

  function submit(event: FormEvent) {
    event.preventDefault()
    const body = `${message.trim()}\n\n${name.trim()}`
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(topic.subject)}&body=${encodeURIComponent(body)}`
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setCopied('done')
    } catch {
      setCopied('failed')
    }
  }

  const field =
    'mt-1.5 block w-full rounded-lg border border-slate-400 bg-white px-3.5 py-3 text-base text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--club-link) dark:border-slate-600 dark:bg-slate-900 dark:text-slate-50'

  return (
    <div>
      <form onSubmit={submit} className="space-y-6">
        <fieldset>
          <legend className="font-bold text-slate-900 dark:text-slate-50">What’s it about?</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {topics.map((t) => (
              <label
                key={t.id}
                className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-slate-300 px-4 font-semibold text-slate-800 has-checked:border-(--club-link) has-checked:bg-(--club-tint) has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--club-link) dark:border-slate-700 dark:text-slate-100"
              >
                <input
                  type="radio"
                  name="topic"
                  value={t.id}
                  checked={t.id === topicId}
                  onChange={() => setTopicId(t.id)}
                  className="size-4 accent-(--club-link)"
                />
                {t.label}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block font-bold text-slate-900 dark:text-slate-50">
          Your name
          <input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={`${field} font-normal`} />
        </label>

        <label className="block font-bold text-slate-900 dark:text-slate-50">
          Message
          <textarea
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-describedby="enquiry-hint"
            className={`${field} font-normal`}
          />
        </label>
        <p id="enquiry-hint" className="-mt-4 text-sm text-slate-600 dark:text-slate-400">
          {topic.hint}
        </p>

        <div>
          <button
            type="submit"
            className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-(--club-primary) px-6 font-bold text-white hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--club-link) sm:w-auto"
          >
            <Mail className="size-5" aria-hidden />
            Open in your email app
          </button>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            You’ll see the finished email before you send it.
          </p>
        </div>
      </form>

      <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-200 pt-6 dark:border-slate-800">
        <a href={`mailto:${email}`} className="font-bold break-all text-(--club-link) hover:underline">
          {email}
        </a>
        <button
          type="button"
          onClick={copyEmail}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-4 text-sm font-bold text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--club-link) dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          {copied === 'done' ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          <span aria-live="polite">
            {copied === 'done' ? 'Email copied' : copied === 'failed' ? 'Couldn’t copy' : 'Copy email'}
          </span>
        </button>
      </div>
    </div>
  )
}
