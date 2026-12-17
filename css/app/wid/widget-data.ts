import type { Props } from "../types/Props";
import type { Config } from "../types/Config";

export const SvLayoutWidgetTags = ["count", "date", "pdnm", "rtc", "txbox", "weather", "events"] as const;

export interface SvLayoutWidgetList {
    type: typeof SvLayoutWidgetTags[number];
    props: Props & {
        text?: string;
        lim?: number;
        config: Config & {
            dsSecs?: boolean;
            text?: string;
        };
    };
}

const thenWidget = (widget: SvLayoutWidgetList) => widget;

export const Template = {
    default: [
        thenWidget({
            type: "date",
            props: {
                id: globalThis.crypto.randomUUID(),
                row: 8,
                col: 7,
                width: 2,
                height: 1,
                config: {
                    bg: "#000",
                    txClr: "#5200ff"
                }
            }
        }),
        thenWidget({
            type: "weather",
            props: {
                id: globalThis.crypto.randomUUID(),
                row: 3,
                col: 9,
                width: 3,
                height: 5,
                config: {
                    bg: "#9ca0ff",
                    txClr: "#fff"
                }
            }
        }),
        thenWidget({
            type: "pdnm",
            props: {
                id: globalThis.crypto.randomUUID(),
                row: 1,
                col: 1,
                width: 14,
                height: 1,
                config: {
                    bg: "#ff5858",
                    txClr: "#fff"
                }
            }
        }),
        thenWidget({
            type: "txbox",
            props: {
                id: globalThis.crypto.randomUUID(),
                row: 3,
                col: 13,
                width: 2,
                height: 4,
                config: {
                    bg: "#fff",
                    txClr: "#000",
                    text: "hello biden"
                }
            }
        }),
        thenWidget({
            type: "count",
            props: {
                id: globalThis.crypto.randomUUID(),
                row: 6,
                col: 1,
                width: 7,
                height: 2,
                config: {
                    bg: "#a46f6f",
                    txClr: "#000",
                    dsSecs: true
                }
            }
        }),
        thenWidget({
            type: "rtc",
            props: {
                id: globalThis.crypto.randomUUID(),
                row: 3,
                col: 1,
                width: 7,
                height: 2,
                config: {
                    bg: "#5cc4ff",
                    txClr: "#000"
                }
            }
        })
    ]
} as const;

interface TemplateAttribution {
    author: string;
    head: string;
    body: string;
    pre?: string;
}

const attrib = (att: TemplateAttribution) => att;

export const TemplateAttrib = {
    default: attrib({
        author: "BeanTheAlien",
        head: "Default",
        body: "The default template."
    })
} as const;
