import { useEffect, useRef } from "react";
import { BEEHIIV_FORMS } from "~/content/site";
import { useLocale } from "~/lib/i18n";

type Props = { accent?: boolean };

const LOADER = "https://subscribe-forms.beehiiv.com/v3/loader.js";

/**
 * Beehiiv's embedded subscribe form. Beehiiv adds the subscriber itself, so the site needs no API key or backend.
 * Its look (colors, font, texts) is set in Beehiiv > Subscribers > Subscribe forms, one form per locale and variant.
 */
export function SubscribeForm({ accent = false }: Props) {
  const { locale } = useLocale();
  const slot = useRef<HTMLDivElement>(null);
  const form = BEEHIIV_FORMS[locale][accent ? "accent" : "default"];

  useEffect(() => {
    const el = slot.current;
    if (!el) return;
    // The loader renders the form's iframe next to the script tag that loaded it.
    const script = document.createElement("script");
    script.src = LOADER;
    script.async = true;
    script.dataset.beehiivForm = form;
    el.replaceChildren(script);
    return () => el.replaceChildren();
  }, [form]);

  return <div className="sub" ref={slot} />;
}
