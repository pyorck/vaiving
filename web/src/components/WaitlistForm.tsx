import { useId, useState, type FormEvent } from 'react';
import type { Copy } from '../i18n';
import { FORMSPREE_ENDPOINT } from '../config';
import { SocialLinks } from './SocialLinks';

type Status = 'idle' | 'sending' | 'done' | 'error';

export function WaitlistForm({ t, source, tone = 'dark' }: { t: Copy['form']; source: string; tone?: 'dark' | 'light' }) {
  const id = useId();
  const [status, setStatus] = useState<Status>('idle');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus('sending');
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus('done');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'done') {
    return (
      <div className={`waitlist waitlist--${tone} waitlist--done`} role="status">
        <p>{t.success}</p>
        <SocialLinks />
      </div>
    );
  }

  return (
    <form className={`waitlist waitlist--${tone}`} onSubmit={onSubmit} noValidate={false}>
      <label htmlFor={id} className="waitlist__label">
        {t.label}
      </label>
      <div className="waitlist__row">
        <input
          id={id}
          type="email"
          name="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder={t.placeholder}
          aria-describedby={`${id}-note`}
        />
        <input type="hidden" name="source" value={source} />
        <button type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? t.sending : t.button}
        </button>
      </div>
      <p id={`${id}-note`} className="waitlist__note" aria-live="polite">
        {status === 'error' ? <span className="waitlist__error">{t.error}</span> : t.note}
      </p>
    </form>
  );
}
