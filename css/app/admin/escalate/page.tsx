"use client";
/* eslint-disable react-hooks/set-state-in-effect */
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function Escalate() {
    const param = useSearchParams();
    const [status, setStatus] = useState("Processing...");
    useEffect(() => {
        const email = param.get("email");
        const token = param.get("token");
        const method = param.get("method");
        if(!email || !token || (method !== "accept" && method !== "deny")) {
            setStatus("Invalid or incomplete signup approval link.");
            return;
        }
        let active = true;
        (async () => {
            setStatus("Processing signup request...");
            try {
                const response = await fetch("http://localhost:3001/admin/escalate", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({ email, token, method })
                });
                const result: { success: boolean, message: string } = await response.json();
                if(!response.ok) throw new Error(result.message);
                if(active) setStatus(result.message);
            } catch(error) {
                console.error(error);
                if(active) setStatus(error instanceof Error ? error.message : "Failed to process signup request.");
            }
        })();
        return () => { active = false; };
    }, [param]);
    return <div>{status}</div>;
}