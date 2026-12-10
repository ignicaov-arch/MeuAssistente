import { useState } from 'react';
import { Calendar, Check, Copy } from 'lucide-react';

interface ProfileCalendarSectionProps {
  gcalIcsUrl: string;
  onGcalIcsUrlChange: (value: string) => void;
  feedToken: string;
}

export function ProfileCalendarSection({
  gcalIcsUrl,
  onGcalIcsUrlChange,
  feedToken,
}: ProfileCalendarSectionProps) {
  const [copied, setCopied] = useState(false);

  const outboundUrl = feedToken
    ? `${window.location.origin}/api/calendar/feed/${feedToken}.ics`
    : '';

  async function copyFeedUrl() {
    if (!outboundUrl) return;
    await navigator.clipboard.writeText(outboundUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="pt-2 border-t border-[var(--hairline)] space-y-3">
      <div className="flex items-center gap-2">
        <Calendar width={17} height={17} className="shrink-0 text-[var(--blush)]" />
        <h2 className="font-semibold text-sm">Espelhamento Google Agenda (ICS)</h2>
      </div>
      <div>
        <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">
          URL secreta iCal do Google Agenda (entrada)
        </label>
        <input
          type="url"
          placeholder="https://calendar.google.com/calendar/ical/.../basic.ics"
          value={gcalIcsUrl}
          onChange={(e) => onGcalIcsUrlChange(e.target.value)}
          className="ui-input"
        />
      </div>
      {outboundUrl && (
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">
            Seu link de saída para assinar no Google Agenda
          </label>
          <div className="flex gap-2">
            <input
              readOnly
              value={outboundUrl}
              className="ui-input text-base text-[var(--muted)]"
            />
            <button
              type="button"
              onClick={() => void copyFeedUrl()}
              className="btn-secondary shrink-0"
            >
              {copied ? (
                <Check width={16} height={16} className="shrink-0" />
              ) : (
                <Copy width={16} height={16} className="shrink-0" />
              )}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
