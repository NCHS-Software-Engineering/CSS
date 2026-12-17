/* eslint-disable react-hooks/immutability */
import React, { useRef, useState } from "react";
import Action from "../Action";
import { adminRoute, AdminRoute, fmtRoute, FormatRoute } from "@/app/sv";
import { Sched } from "@/app/types/Sched";
import { PName } from "@/app/types/PName";
import { FStyleGuide } from "@/app/server/server";

export default function FormatAction() {
    const [read, setRead] = useState<FormatRoute["every"]["message"]>();
    const [fMeta, setMeta] = useState<{ room: string, style: FStyleGuide }>();
    const [partMeta, setPartMeta] = useState<Partial<FStyleGuide>>();
    const [roomName, setRoomName] = useState<string>();
    const style: Record<string, React.CSSProperties> = {
        form: { padding: "10px", borderRadius: "10px" }
    };
    const __apply = <T extends keyof FStyleGuide>(key: T, v: FStyleGuide[T]) => {
        const meta = partMeta ?? {};
        meta[key] = v;
        setPartMeta(meta);
    }
    return <Action<void> read={async () => {
        setRead((await fmtRoute.json("every")).message);
    }} write={async () => {
        if(!fMeta) return;
        await fmtRoute.json("create", {
            room: fMeta.room,
            style: fMeta.style
        });
        setMeta(undefined);
    }} update={async () => {
        if(!fMeta) return;
        await fmtRoute.json("put", {
            room: fMeta.room,
            style: fMeta.style
        });
    }} delete={async () => {
        if(!roomName) return;
        await fmtRoute.json("drop", {
            room: roomName
        });
    }}>
        <h3>Read Rooms</h3>
        <div>{read && JSON.stringify(read, null, 4)}</div>
        <h3>Write/Update Rooms + Styles</h3>
        <form style={style.form} onSubmit={(e) => {
            e.preventDefault();
            setMeta({ room: e.currentTarget.room.value, style: partMeta as FStyleGuide });
        }}>
            <input type="text" placeholder="Enter room name here..." id="room" name="room"/>
            <div>
                <form onSubmit={(e) => {
                    e.preventDefault();
                    if(!partMeta) return;
                    setPartMeta(partMeta);
                    setPartMeta({});
                }}>
                    <label htmlFor="bgc">Background Color</label>
                    <input type="text" placeholder="Background color..." required={!partMeta} disabled={partMeta && "img" in partMeta && !!partMeta?.img?.length} onInput={(e) => __apply("color", e.currentTarget.value)} name="bgc"/>
                    <label htmlFor="bgi">Background Image</label>
                    <input type="url" placeholder="Background image (URL)..." required={!partMeta} disabled={partMeta && "color" in partMeta && !!partMeta?.color?.length} onInput={(e) => __apply("img", e.currentTarget.value)} name="bgi"/>
                    <button type="submit">Done</button>
                </form>
            </div>
            <button type="submit">Save Meta</button>
        </form>
        <h3>Drop Rooms</h3>
        <form style={style.form} onSubmit={async (e) => {
            e.preventDefault();
            setRoomName(e.currentTarget.room.value);
        }}>
            <input type="text" placeholder="Enter room name here..." name="room"/>
            <button type="submit">Drop Room</button>
        </form>
    </Action>
}