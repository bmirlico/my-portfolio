import { useId } from "react";
import { SearchIcon } from "~/components/icons";

type Props = { value: string; onChange: (value: string) => void; placeholder: string; className?: string };

export function SearchBox({ value, onChange, placeholder, className = "search" }: Props) {
  const id = useId();
  return (
    <div className={className}>
      <SearchIcon />
      <label htmlFor={id} className="sr-only">
        {placeholder}
      </label>
      <input id={id} type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}
