/** An error message that screen readers announce. Renders nothing without text. */
function Notice({ text }: { text?: string }) {
    if (!text) return null;
    return <p role="alert" className="rounded-lg bg-stop/10 px-4 py-3 font-medium text-stop">{text}</p>;
}

export default Notice;
