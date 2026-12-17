"use client";
/* eslint-disable react-hooks/set-state-in-effect */
import Cat from "@/app/anim/Cat";
import { Template, TemplateAttrib, SvLayoutWidgetTags } from "@/app/wid/widget-data";
import type { SvLayoutWidgetList } from "@/app/wid/widget-data";
import { fmtRoute, FormatRoute, widgetRoute, WidgetRoute } from "@/app/sv";
import { createProcessor } from "@/app/wid/processor";
import { useSearchParams } from "next/navigation";
import React, { JSX, Suspense, useRef, useEffect, useState } from "react";
import Image from "next/image";
import styles from "./editor.module.css";

type DeepKeyOf<T> = T extends object
    ? { [K in keyof T]-?: K extends string ? K | DeepKeyOf<T[K]> : never }[keyof T]
    : never;
type DeepValueOf<T, K extends string> = T extends object
    ? { [P in keyof T]: P extends K ? T[P] : DeepValueOf<T[P], K> }[keyof T]
    : never;

const updateDeepKey = <T,>(value: T, key: string, next: unknown): T => {
    if(Array.isArray(value)) return value.map(child => updateDeepKey(child, key, next)) as T;
    if(!value || typeof value !== "object") return value;
    return Object.fromEntries(Object.entries(value).map(([childKey, child]) => [
        childKey,
        childKey === key ? next : updateDeepKey(child, key, next)
    ])) as T;
};

function Tabs<T extends readonly string[], K extends T[number]>({ tabs, tab, map, dtab }: { tabs: T, tab: K, map: Record<K, JSX.Element>, dtab: React.Dispatch<React.SetStateAction<K>> }) {
    return <section className={styles.dock}>
        <div className={styles.tabs} role="tablist">{tabs.map(x => {
            return <button
                type="button"
                role="tab"
                aria-selected={x == tab}
                className={`${styles.tab} ${x == tab ? styles.activeTab : ""}`}
                onClick={() => dtab(x as K)}
                key={x}
            >{x}</button>
        })}</div>
        <div className={styles.tabPanel} role="tabpanel">{map[tab]}</div>
    </section>
}
function EditorContent() {
    const [room, setRoom] = useState<string>();
    const param = useSearchParams();
    useEffect(() => {
        setRoom(param.get("room") ?? undefined);
    }, [param]);
    const [wid, setWid] = useState<SvLayoutWidgetList[]>();
    const [cacheReady, setCacheReady] = useState(false);
    const [amWait, setWait] = useState(false);
    const [elm, setElm] = useState<JSX.Element>();
    const [elmSrc, setSrc] = useState<SvLayoutWidgetList>();
    const __tabs = ["design", "inspector", "template", "retarget"] as const;
    type ETab = typeof __tabs[number];
    const [tab, setTab] = useState<ETab>("design");
    const [rqIns, setRqI] = useState<SvLayoutWidgetList["type"]>();
    const [tins, setTIns] = useState<keyof typeof Template>();
    const [dn, setDN] = useState("Untitled Design");
    const [editing, setEdit] = useState(false);
    const [suggest, setSuggest] = useState<string[]>([]);
    // const [blurEvent, setBlurEvent] = useState<React.FocusEvent<HTMLInputElement>>();
    const roomIR = useRef<HTMLInputElement>(null);
    const [showTg, setSTG] = useState(false);
    const wids = (x: WidgetRoute["view"][1]["message"]) => x.flatMap(({ widget }) => widget);
    // FIX: move this to dedicated loading button
    // useEffect(() => {
    //     if(!room) return;
    //     setWait(true);
    //     (async () => {
    //         setWid(wids((await widgetRoute.json("view", { room })).message));
    //     })();
    //     setWait(false);
    // }, [room]);
    const proc = createProcessor(undefined, undefined);
    const __inspect = (x: JSX.Element, src?: SvLayoutWidgetList) => {
        setElm(x);
        setSrc(src);
        setTab("inspector");
        setRqI(undefined);
    }

    const __widStr = (space = 4) => JSON.stringify(wid ?? [], null, space);
    useEffect(() => {
        const cache = localStorage.getItem("design-cache");
        try {
            if(cache) {
                const parsed: unknown = JSON.parse(cache);
                if(!Array.isArray(parsed)) throw new TypeError("Design cache must contain an array of widgets.");
                setWid(parsed as SvLayoutWidgetList[]);
                console.log("Progress restored!");
            }
        } catch(error) {
            console.error("Unable to restore the saved design.", error);
        } finally {
            setCacheReady(true);
        }
    }, []);
    useEffect(() => {
        if(!cacheReady) return;
        localStorage.setItem("design-cache", JSON.stringify(wid ?? []));
    }, [cacheReady, wid]);
    useEffect(() => {
        if(!room) return;
        (async () => {
            setSuggest((await widgetRoute.json("suggest", { input: room })).message);
        })();
    }, [room]);
    const roomTargeter = <div>
        <input placeholder="Enter room name..." onBlur={(e) => setRoom(e.currentTarget.value)} ref={roomIR}/>
        {suggest.length && <p style={{ fontSize: "10px", color: "lightgray" }}><span>Did you mean {suggest.map(x => <span style={{
            textDecoration: "underline",
            color: "#006faf"
        }} onClick={() => {
            if(!roomIR.current) return;
            roomIR.current.value = x;
        }} key={x}>{x}</span>)}?</span></p>}
        <button onClick={async () => {
            if(!room) return;
            setWait(true);
            setWid(wids((await widgetRoute.json("view", { room })).message));
            setWait(false);
        }}>Load Design</button>
    </div>;
    return <main className={styles.editor}>
        {!cacheReady ? <section className={styles.emptyState}>
                <p>Loading saved design...</p>
            </section> : !wid ? <section className={styles.emptyState}>
                <p>No widgets available. You might need to enter a room.</p>
                {roomTargeter}
                <p>Or, <button onClick={() => setWid([])}>Start An Empty Design</button></p>
            </section> :
        <>
            <header className={styles.header}>
                {!editing ? <h1 className={styles.title} onClick={() => {
                    if(room) return;
                    setEdit(true);
                }}>{room ? `Room ${room}'s Design` : dn}</h1> : <input className={styles.titleInput} value={dn} defaultValue={dn} placeholder="Untitled Design" onBlur={(e) => {
                    const v = e.currentTarget.value;
                    setDN(!v.trim().length ? "Untitled Design" : v);
                    setEdit(false);
                }}/>}
                <div className={styles.actions}>
                    <button className={styles.actionButton} onClick={async () => {
                        if(!room) return;
                        setWait(true);
                        await widgetRoute.json("make", { room, widget: wid });
                        setWait(false);
                    }}>Upload (Create)</button>
                    <button className={styles.actionButton} onClick={async () => {
                        if(!room) return;
                        setWait(true);
                        await widgetRoute.json("dust", { room, widget: wid });
                        setWait(false);
                    }}>Upload (Update)</button>
                    <button className={styles.actionButton} onClick={() => {
                        setWait(true);
                        const url = URL.createObjectURL(new Blob([__widStr()], { type: "application/json" }));
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `${room ? `room${room}-design` : dn}.json`;
                        a.click();
                        URL.revokeObjectURL(url);
                        setWait(false);
                        console.log("Downloaded design.");
                    }}>Save Design</button>
                    <button className={styles.actionButton} onClick={async () => {
                        if(!room) return;
                        setWait(true);
                        await widgetRoute.json("eat", { room });
                        setWait(false);
                    }}>Delete Design</button>
                    <button className={styles.actionButton} onClick={() => setWid(undefined)}>Unload Design</button>
                </div>
            </header>
            <section className={styles.canvasArea} onClick={(event) => {
                if(event.target !== event.currentTarget) return;
                // clicking underlying background
                // returns to design tab
                setElm(undefined);
                setSrc(undefined);
                setTab("design");
                setRqI(undefined);
            }}>
                <div className={styles.canvas}>
                {wid && wid.map(proc).filter(x => !!x).map((x, i) => {
                        const out = React.cloneElement(x, {
                            onClick: (event: React.MouseEvent) => {
                                event.stopPropagation();
                                __inspect(x, wid[i]);
                            }
                        });
                        // if the requested-to-be-inspected
                        // inspection type matches the src
                        // element tag type, then inspect this
                        if(rqIns && wid[i].type == rqIns) __inspect(out, wid[i]);
                        return out;
                    }
                )}
                </div>
            </section>
            <Cat apd={false} show={amWait}/>
            <Tabs tabs={__tabs} tab={tab} dtab={setTab} map={{
                design: <div className={styles.widgetList}>{SvLayoutWidgetTags.map(x => {
                    const inp = <input type="checkbox" checked={wid && wid.some(y => y.type == x)} onChange={(e) => {
                        const c = e.currentTarget.checked;
                        if(!wid) return;
                        if(c) setWid(wid.concat({
                            type: x,
                            props: {
                                id: "",
                                text: "",
                                config: {
                                    bg: "#fff",
                                    txClr: "#000",
                                    text: ""
                                }
                            }
                        }));
                        else setWid(wid.filter(y => y.type != x));
                    }} onClick={(e) => e.stopPropagation()}/>
                    return <label className={styles.widgetToggle} onClick={() => {
                        // only request inspection when checked
                        // (that's when it will be rendered)
                        if(inp.props.checked) setRqI(x);
                    }} key={x}>{inp} {x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()}</label>
                })}</div>,
                inspector: <div>
                    {!elm ? "No active element. Select an element to start inspecting." :
                        (!elmSrc ? "Inspection Error: No Widget Source for active element." : (() => {
                            const __change = <D extends DeepKeyOf<typeof elmSrc>>(k: D, v: DeepValueOf<typeof elmSrc, D>) => {
                                setWid(wid.map(x => x.type != elmSrc.type ? x : updateDeepKey(x, k, v)));
                            }
                            return <div className={styles.inspector}>
                                <input placeholder="Element ID..." value={elmSrc.props.id} defaultValue={elmSrc.props.id} onBlur={(e) => __change("id", e.currentTarget.value)}/>
                                <input type="number" value={elmSrc.props.width} name="width" min={0} onBlur={(e) => __change("width", Number(e.currentTarget.value))}/>
                                <label htmlFor="width">Width</label>
                                <input type="number" value={elmSrc.props.height} name="height" min={0} onBlur={(e) => __change("width", Number(e.currentTarget.value))}/>
                                <label htmlFor="height">Height</label>
                                <input type="number" value={elmSrc.props.row} name="row" min={0} onBlur={(e) => __change("row", Number(e.currentTarget.value))}/>
                                <label htmlFor="row">Rows</label>
                                <input type="number" value={elmSrc.props.col} name="col" min={0} onBlur={(e) => __change("col", Number(e.currentTarget.value))}/>
                                <label htmlFor="col">Columns</label>
                                <input type="color" value={elmSrc.props.config.txClr} name="txclr" onChange={(e) => __change("txClr", e.currentTarget.value)}/>
                                <label htmlFor="txclr">Text Color</label>
                                <input type="color" value={elmSrc.props.config.bg} name="bg" onChange={(e) => __change("bg", e.currentTarget.value)}/>
                                <label htmlFor="bg">Background Color</label>
                                {elmSrc.type == "txbox" && <input placeholder="Textbox text..." value={elmSrc.props.config.text} name="tx" onBlur={(e) => __change("text", e.currentTarget.value)}/>}
                            </div>
                        })())}
                </div>,
                template: <div className={tins ? styles.templateDetails : styles.templateList}>
                        {!tins ? Object.keys(Template).map(x => {
                            return <button className={styles.templateButton} onClick={() => {
                                // setWid(Template[x as keyof typeof Template] as unknown as SvLayoutWidgetList[]);
                                setTIns(x as keyof typeof Template);
                            }} key={x}>{x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()}</button>
                        }) : <div style={{ display: "flex", flexDirection: "row" }}>
                                <Image className={styles.templatePreview} src={TemplateAttrib[tins].pre ?? "file.svg"} alt="template preview pic" width={640} height={360}/>
                                <div style={{ display: "flex", flexDirection: "column" }}>
                                    <h1>{TemplateAttrib[tins].head}</h1>
                                    <p style={{ fontSize: "10px", color: "lightgray" }}>Authored by {TemplateAttrib[tins].author}</p>
                                    <p>{TemplateAttrib[tins].body}</p>
                                    <div style={{ marginBottom: "15px" }}/>
                                    <button className={styles.templateButton} onClick={() => {
                                        setWid(Template[tins] as unknown as SvLayoutWidgetList[]);
                                    }}>Use This Template</button>
                                </div>
                            </div>
                        }

                </div>,
                retarget: <div>
                    <p>Active: {room ?? "<No Target>"}</p>
                    <button onClick={() => setSTG(!showTg)}>{!showTg ? "Start" : "Stop"} Retargeting</button>
                    {showTg && roomTargeter}
                </div>
            }}/>
        </>}
    </main>
}

export default function Editor() {
    return <Suspense fallback={<div>Loading editor...</div>}>
        <EditorContent/>
    </Suspense>;
}