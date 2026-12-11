import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { formatDate, useLocale } from "~/lib/i18n";

export type Day = [date: string, count: number];

type Props = {
  title: string;
  href: string;
  icon: ReactNode;
  days: Day[];
  colors: [string, string, string, string, string];
  summary: string;
  unit: [singular: string, plural: string];
};

const CELL = 10;
const GAP = 3;
const STEP = CELL + GAP;
const LEFT = 28;
const TOP = 16;

/** GitHub-style calendar of daily activity over the last year. */
export function Heatmap({ title, href, icon, days, colors, summary, unit }: Props) {
  const { locale, t } = useLocale();
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  // On narrow screens the calendar scrolls: start on the most recent weeks.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  const max = Math.max(1, ...days.map(([, c]) => c));
  const level = (c: number) => (c === 0 ? 0 : c <= max * 0.25 ? 1 : c <= max * 0.5 ? 2 : c <= max * 0.75 ? 3 : 4);
  const firstWeekday = days.length ? new Date(`${days[0][0]}T00:00:00Z`).getUTCDay() : 0;
  const width = Math.ceil((days.length + firstWeekday) / 7) * STEP + LEFT;
  const height = 7 * STEP + TOP;
  // 2024-01-07 was a Sunday, so 2024-01-07 + d is weekday d.
  const weekday = (d: number) => formatDate(new Date(Date.UTC(2024, 0, 7 + d)).toISOString(), locale, { weekday: "short" });

  const onMove = (e: MouseEvent<SVGSVGElement>) => {
    const i = (e.target as SVGElement).dataset?.i;
    if (i === undefined) return setTip(null);
    const [date, count] = days[Number(i)];
    const rect = (e.target as SVGElement).getBoundingClientRect();
    const day = formatDate(date, locale, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
    setTip({ x: rect.left + rect.width / 2, y: rect.top, text: `${count} ${unit[count === 1 ? 0 : 1]} · ${day}` });
  };

  return (
    <figure className="card heatmap">
      <figcaption>
        {icon}
        <a href={href}>{title}</a>
        <span className="s">{summary}</span>
      </figcaption>
      <div className="scroll" ref={scroller}>
        <svg
          className="grid"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`${title}: ${summary}`}
          onMouseMove={onMove}
          onMouseLeave={() => setTip(null)}
        >
          <g aria-hidden="true">
            {days.map(([date], i) => {
              if (!date.endsWith("-01")) return null;
              const x = Math.floor((i + firstWeekday) / 7) * STEP + LEFT;
              return (
                <text key={date} x={x} y={10}>
                  {formatDate(date, locale, { month: "short" })}
                </text>
              );
            })}
            {[1, 3, 5].map((d) => (
              <text key={d} x={0} y={d * STEP + TOP + 9}>
                {weekday(d)}
              </text>
            ))}
          </g>
          {days.map(([date, count], i) => {
            const k = i + firstWeekday;
            return (
              <rect
                key={date}
                data-i={i}
                x={Math.floor(k / 7) * STEP + LEFT}
                y={(k % 7) * STEP + TOP}
                width={CELL}
                height={CELL}
                fill={colors[level(count)]}
              />
            );
          })}
        </svg>
      </div>
      <div className="ft" aria-hidden="true">
        <span>{t.about.less}</span>
        {colors.map((c) => (
          <i key={c} style={{ background: c }} />
        ))}
        <span>{t.about.more}</span>
      </div>
      {tip && (
        <div className="tip" style={{ left: tip.x, top: tip.y }}>
          {tip.text}
        </div>
      )}
    </figure>
  );
}
