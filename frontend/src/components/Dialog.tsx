import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

interface DialogProps {
    title: string;
    onClose: () => void;
    children: ReactNode;
}

/** Modal built on the native dialog, which traps focus and closes on Escape. Mount it to open it. */
function Dialog({ title, onClose, children }: DialogProps) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;
        dialog?.showModal();
        return () => dialog?.close();
    }, []);

    return (
        <dialog
            ref={ref}
            aria-label={title}
            className="dialog"
            onCancel={(e) => {
                e.preventDefault();
                onClose();
            }}
        >
            <h2 className="mb-4 text-2xl">{title}</h2>
            {children}
        </dialog>
    );
}

export default Dialog;
