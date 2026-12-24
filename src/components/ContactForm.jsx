import { useState } from 'react';
import { ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ContactForm({
  accessKey = import.meta.env.VITE_WEB3FORMS_KEY || 'YOUR_WEB3FORMS_ACCESS_KEY',
}) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    botcheck: '',
  });
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.botcheck) return; // Honeypot caught a bot

    if (!accessKey || accessKey === 'YOUR_WEB3FORMS_ACCESS_KEY') {
      setStatus('error');
      setErrorMsg(
        'Missing Web3Forms access key. Add VITE_WEB3FORMS_KEY to your .env file and restart the dev server.'
      );
      return;
    }

    setStatus('sending');
    setErrorMsg('');

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `Portfolio Inquiry from ${formData.name}`,
          from_name: 'Chetan Kamble Portfolio',
          name: formData.name,
          email: formData.email,
          replyto: formData.email,
          message: formData.message,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        setStatus('sent');
        setFormData({ name: '', email: '', message: '', botcheck: '' });
      } else {
        setStatus('error');
        setErrorMsg(data.message || 'Could not send message. Please try again.');
      }
    } catch {
      setStatus('error');
      setErrorMsg('Network error. Please check your connection and try again.');
    }
  };

  return (
    <div className="relative w-full max-w-md rounded-xl bg-[#09090b] border border-white/15 p-6 sm:p-7 shadow-[0_-4px_24px_-6px_rgba(255,255,255,0.18)]">
      {/* Subtle top metallic highlight */}
      <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <span className="text-[11px] font-medium tracking-[0.16em] text-zinc-300 uppercase">
          Send a Message
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Available
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Hidden honeypot field for bots */}
        <input
          type="checkbox"
          name="botcheck"
          checked={Boolean(formData.botcheck)}
          onChange={(e) =>
            setFormData((prev) => ({
              ...prev,
              botcheck: e.target.checked ? '1' : '',
            }))
          }
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
        />

        <div>
          <label
            htmlFor="name"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            Your Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            value={formData.name}
            onChange={handleChange}
            placeholder="Alex Johnson"
            className="w-full rounded-lg bg-white/[0.03] border border-white/12 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white/35 transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            value={formData.email}
            onChange={handleChange}
            placeholder="alex@example.com"
            className="w-full rounded-lg bg-white/[0.03] border border-white/12 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white/35 transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="message"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            required
            value={formData.message}
            onChange={handleChange}
            placeholder="Tell me about your project or inquiry..."
            className="w-full rounded-lg bg-white/[0.03] border border-white/12 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white/35 transition-colors resize-none"
          />
        </div>

        {status === 'error' && (
          <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {status === 'sent' && (
          <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Message sent! I&apos;ll get back to you soon.</span>
          </div>
        )}

        <button
          type="submit"
          disabled={status === 'sending'}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-white text-black text-sm font-medium py-2.5 hover:bg-zinc-200 disabled:opacity-60 transition-colors cursor-pointer"
        >
          <span>
            {status === 'sending' ? 'Sending...' : 'Send Message'}
          </span>
          {status !== 'sending' && <ArrowRight className="w-4 h-4" />}
        </button>
      </form>
    </div>
  );
}