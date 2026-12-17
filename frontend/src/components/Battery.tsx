function Battery({ level }: { level: number }) {
    return (
        <span className="inline-flex items-center gap-2 tabular-nums">
            <span aria-hidden="true" className="h-3 w-7 rounded-sm border border-muted p-px">
                <span
                    className={`block h-full rounded-[1px] ${level < 30 ? "bg-stop" : "bg-go"}`}
                    style={{ width: `${level}%` }}
                />
            </span>
            <span><span className="sr-only">Battery </span>{level}%</span>
        </span>
    );
}

export default Battery;
