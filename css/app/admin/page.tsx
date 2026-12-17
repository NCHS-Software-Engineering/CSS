"use client";
import { CSSProperties, useEffect, useState } from "react";
import Valid from "./auth/Valid";
import { adminRoute, AdminRoute } from "../sv";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

export default function Admin() {
    const style: CSSProperties = { borderRadius: "10px", backgroundColor: "#0027a7", padding: "10px", width: "220px", maxWidth: "100%" };
    return <Valid>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", gap: "10px" }}>
            <h3>Hi, admin.</h3>
            <p>Check out these actions:</p>
            <button style={style}><Link href="./admin/action/room">Room Actions</Link></button>
            <button style={style}><Link href="./admin/action/sched">Schedule Actions</Link></button>
            <button style={style}><Link href="./admin/action/event">Event Actions</Link></button>
            <button style={style}><Link href="./admin/action/format">Format Actions</Link></button>
            <button style={style}><Link href="./admin/editor/">Design Editor</Link></button>
        </div>
    </Valid>
}