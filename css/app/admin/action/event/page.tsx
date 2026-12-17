/* eslint-disable react-hooks/immutability */
import React, { useRef, useState } from "react";
import Action from "../Action";
import { eventRoute, EventRoute } from "@/app/sv";
import { EventDetail } from "@/app/server/server";

export default function EventAction() {
    const [read, setRead] = useState<EventRoute["all"]["message"]>();
    const [evMeta, setMeta] = useState<EventDetail>();
    const [evName, setEvName] = useState<string>();
    const style: Record<string, React.CSSProperties> = {
        form: { padding: "10px", borderRadius: "10px" }
    };
    return <Action<void> read={async () => {
        setRead((await eventRoute.json("all")).message);
    }} write={async () => {
        if(!evMeta) return;
        await eventRoute.json("gen", {
            name: evMeta.name,
            time: evMeta.time
        });
        setMeta(undefined);
    }} update={async () => {
        if(!evMeta) return;
        await eventRoute.json("upder", {
            name: evMeta.name,
            time: evMeta.time
        });
    }} delete={async () => {
        if(!evName) return;
        await eventRoute.json("drop", {
            name: evName
        });
    }}>
        <h3>Read Rooms</h3>
        <div>{read && JSON.stringify(read, null, 4)}</div>
        <h3>Write/Update Events + Times</h3>
        <form style={style.form} onSubmit={(e) => {
            e.preventDefault();
            setMeta({ name: e.currentTarget.nme.value, time: e.currentTarget.time.value });
        }}>
            <input type="text" placeholder="Enter name here..." id="name" name="nme" required/>
            <input type="time" id="time" name="time" required/>
            <button type="submit">Save Meta</button>
        </form>
        <h3>Drop Rooms</h3>
        <form style={style.form} onSubmit={async (e) => {
            e.preventDefault();
            setEvName(e.currentTarget.nme.value);
        }}>
            <input type="text" placeholder="Enter name here..." name="name"/>
            <button type="submit">Drop Room</button>
        </form>
    </Action>
}