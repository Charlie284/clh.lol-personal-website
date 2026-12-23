type FilterSelectProps = {
  id: string;
  label: string;
  value: string;
  disabled: boolean;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
};

/* Each option list opens with its own description ("All tags"), so the label
   only needs to reach assistive technology. */
export default function FilterSelect({ id, label, value, disabled, options, onChange }: FilterSelectProps) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="sr-only">{label}</label>
      <select id={id} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} className="select w-full">
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </div>
  );
}
