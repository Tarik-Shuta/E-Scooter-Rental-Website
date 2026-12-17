import type { ReactNode } from "react";

/** Horizontally scrollable table. Rows are passed as children. */
function Table({ headers, children }: { headers: string[]; children: ReactNode }) {
    return (
        <div className="relative overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap tabular-nums [&_td]:px-3 [&_td]:py-3 [&_th]:px-3 [&_th]:py-3">
                <thead className="border-b-2 border-muted">
                    <tr>{headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-line">{children}</tbody>
            </table>
        </div>
    );
}

export default Table;
