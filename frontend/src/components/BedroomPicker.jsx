import { BEDROOM_OPTIONS } from '../bedrooms'

// type of home dropdown on the finances step, the value is stored in journey layout
export default function BedroomPicker({ value, onChange }) {
    return (
        <div className="bedroom-picker">
        <label htmlFor="bedrooms">Type of home</label>
        <select
            id="bedrooms"
            value={value}
            onChange={(event) => onChange(event.target.value)}
        >
            {BEDROOM_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
                {option.label}
            </option>
            ))}
        </select>
        </div>
    )
}