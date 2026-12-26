import { useId, useState, type FormEvent } from "react";
import { PERSON } from "~/content/site";
import { useLocale } from "~/lib/i18n";
import { subscribe, type SubscribeResult } from "~/lib/subscribe";

type Props = { accent?: boolean };

export function SubscribeForm({ accent = false }: Props) {
  const { t } = useLocale();
  const id = useId();
  const [status, setStatus] = useState<"idle" | "sending" | SubscribeResult>("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    setStatus("sending");
    setStatus(await subscribe(email));
  }

  if (status === "ok" || status === "already") {
    return (
      <p className="form-msg ok" role="status">
        {status === "ok" ? t.form.success : t.form.already}
      </p>
    );
  }

  return (
    <>
      <form className="sub" onSubmit={onSubmit} noValidate>
        <label htmlFor={id} className="sr-only">
          {t.form.emailLabel}
        </label>
        <input
          id={id}
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder={t.form.placeholder}
          aria-invalid={status === "invalid" || undefined}
        />
        <button className={accent ? "btn accent" : "btn"} disabled={status === "sending"}>
          {status === "sending" ? t.form.sending : t.subscribe}
        </button>
      </form>
      {status === "invalid" && (
        <p className="form-msg" role="alert">
          {t.form.invalid}
        </p>
      )}
      {status === "error" && (
        <p className="form-msg" role="alert">
          {t.form.fallback} <a href={PERSON.newsletterFallback}>thelearningmachine.beehiiv.com</a>.
        </p>
      )}
    </>
  );
}
