import { useConversation } from "@elevenlabs/react";
import { useEffect, useRef } from "react";
import { useLocale } from "~/lib/i18n";

type Props = { agentId: string; onEnd: (reason: "user" | "mic" | "error") => void };

export default function AgentSession({ agentId, onEnd }: Props) {
  const { t } = useLocale();
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;
  const conversation = useConversation({
    onError: () => onEndRef.current("error"),
  });
  const conversationRef = useRef(conversation);
  conversationRef.current = conversation;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        if (!cancelled) onEndRef.current("mic");
        return;
      }
      try {
        if (!cancelled) await conversationRef.current.startSession({ agentId, connectionType: "webrtc" });
      } catch {
        if (!cancelled) onEndRef.current("error");
      }
    })();
    return () => {
      cancelled = true;
      void conversationRef.current.endSession();
    };
  }, [agentId]);

  const connected = conversation.status === "connected";
  const end = async () => {
    await conversation.endSession();
    onEnd("user");
  };

  return (
    <span className="agent-live" role="status">
      <span className={conversation.isSpeaking ? "pulse speaking" : "pulse"} aria-hidden="true" />
      {!connected ? t.agent.connecting : conversation.isSpeaking ? t.agent.speaking : t.agent.listening}
      <button type="button" onClick={end}>
        {t.agent.end}
      </button>
    </span>
  );
}
