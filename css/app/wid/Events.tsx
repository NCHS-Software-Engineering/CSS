"use client";
import { useEffect, useState } from "react";
import { Props } from "../types/Props";
import PprST from "../defs/PprST";
import { PropElem } from "../types/PropElem";
import { eventRoute, EventRoute } from "../sv";
import Ppr from "../defs/Ppr";

export default function Events({ id, row, col, width, height, config, lim }: Props & { lim?: number }): PropElem {
    const [now, setNow] = useState(-1);
    const [crow, setRow] = useState((row ?? 0) + 1);
    const [ccol, setCol] = useState((col ?? 0) + 1);
    const [cwidth, setWidth] = useState(width ?? 1);
    const [cheight, setHeight] = useState(height ?? 1);
    const [ev, setEv] = useState<EventRoute["all"]["message"]>();
    useEffect(() => {
        setNow(Date.now());
        const iv = setInterval(() => setNow(Date.now()), 3600000);
        return () => clearInterval(iv);
    }, []);
    useEffect(() => {
        (async () => setEv((await eventRoute.json("all")).message))();
    }, []);
    return <Ppr props={{ width: cwidth, height: cheight, config, row: crow, col: ccol, id }}>
        <div style={{ width: "100%", height: "100%" }}>
            {ev && ev.slice(0, lim ?? ev.length)
                .filter(e => (new Date(e.time)) > (new Date(now)))
                .map(e => {
                    const diffMs = Math.abs(new Date(e.time).getTime() - new Date(now).getTime());
                    // Convert to other units
                    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
                    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                    return <div key={e.id}>
                        <p>{e.name}</p>
                        <p>{`${diffDays} days ${diffHours} hours`}</p>
                    </div>
                }
            )}
        </div>
    </Ppr>;
}