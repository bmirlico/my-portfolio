import { lazy, Suspense, useState } from "react";
import { useLocale } from "~/lib/i18n";

const AGENT_ID: string | undefined = import.meta.env.VITE_ELEVENLABS_AGENT_ID;
const PHONE: string | undefined = import.meta.env.VITE_ELEVENLABS_PHONE_NUMBER;

// The ElevenLabs SDK is only downloaded when someone actually starts a conversation.
const AgentSession = lazy(() => import("./AgentSession"));

/** "Talk to my agent": a voice conversation in the browser, or a phone call on touch devices. */
export function TalkToAgent() {
  const { t } = useLocale();
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!AGENT_ID && !PHONE) return null;

  const start = () => {
    setError(null);
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (PHONE && (touch || !AGENT_ID)) {
      window.location.href = `tel:${PHONE}`;
      return;
    }
    setActive(true);
  };

  if (active && AGENT_ID) {
    return (
      <Suspense fallback={<span className="agent-live">{t.agent.connecting}</span>}>
        <AgentSession
          agentId={AGENT_ID}
          onEnd={(reason) => {
            setActive(false);
            if (reason === "mic") setError(t.agent.micDenied);
            if (reason === "error") setError(t.agent.failed);
          }}
        />
      </Suspense>
    );
  }

  return (
    <>
      <button type="button" className="agent" onClick={start}>
        {t.agent.talk} →
      </button>
      {error && (
        <span className="agent-error" role="alert">
          {error}
        </span>
      )}
    </>
  );
}
