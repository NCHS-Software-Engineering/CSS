"use client";
import type { ReactNode } from "react";

type ActionHandler<T> = () => T | Promise<T>;

interface ActionOpt<T> {
    children?: ReactNode;
    read?: ActionHandler<T>;
    write?: ActionHandler<T>;
    update?: ActionHandler<T>;
    delete?: ActionHandler<T>;
}

export default function Action<T>({
    children,
    read,
    write,
    update,
    delete: onDelete
}: ActionOpt<T>) {
    return <div>
        {children}
        <div>
            {read && <button type="button" onClick={read} className="tip" data-tip="Click this button to read data.">Read</button>}
            {write && <button type="button" onClick={write} className="tip" data-tip="Click this button to write new data.">Write</button>}
            {update && <button type="button" onClick={update} className="tip" data-tip="Click this button to update old data.">Update</button>}
            {onDelete && <button type="button" onClick={onDelete} className="tip" data-tip="Click this button to delete data.">Delete</button>}
        </div>
    </div>;
}