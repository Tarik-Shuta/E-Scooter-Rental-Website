import { useState } from "react";
import { formatCurrency, formatDuration } from "../utils/format.ts";

function FareCalculator({ pricePerMinute }: { pricePerMinute: number }) {
    const [minutes, setMinutes] = useState(12);

    return (
        <div>
            <label htmlFor="minutes" className="block text-lg">
                A ride of <strong className="tabular-nums">{formatDuration(minutes)}</strong> costs
            </label>
            <output htmlFor="minutes" className="block font-sign text-7xl font-bold text-priority tabular-nums sm:text-8xl">
                {formatCurrency(minutes * pricePerMinute)}
            </output>
            <input
                id="minutes"
                type="range"
                min={1}
                max={60}
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
                className="mt-6 h-8 w-full cursor-pointer accent-priority"
            />
        </div>
    );
}

export default FareCalculator;
