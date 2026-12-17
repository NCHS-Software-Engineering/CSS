import { SvLayoutWidgetList } from "../server/server";
import Count from "./Count";
import Dates from "./Dates";
import PdNm from "./PdNm";
import RTC from "./RTC";
import Txbox from "./Txbox";
import Weather from "./Weather";
import { PName } from "../types/PName";
import { JSX } from "react/jsx-runtime";
import Events from "./Events";

export default function process(w: SvLayoutWidgetList, i: number, prdNm: PName | undefined, cd: number | undefined) {
    const props = { ...w.props, id: String(i) };
    switch(w.type) {
        case "count":
            return <Count key={i} {...props} config={{ ...props.config, dsSecs: props.config.dsSecs ?? false }} delta={cd} prdNm={prdNm}/>;
        case "rtc":
            return <RTC key={i} {...props}/>;
        case "date":
            return <Dates key={i} {...props}/>;
        case "pdnm":
            return <PdNm key={i} {...props} periodName={prdNm}/>;
        case "weather":
            return <Weather key={i} {...props}/>;
        case "txbox": {
            const text = props.text?.length ? props.text : props.config.text ?? props.text;
            if(typeof text != "string") {
                console.error(`Textbox widget at index ${i} is missing its text`);
                return null;
            }
            return <Txbox key={i} {...props} text={text}/>;
        }
        case "events":
            return <Events key={i} {...props} lim={w.props.lim}/>
        default:
            console.error(`Unsupported widget type received: ${w.type}`);
            return null;
    }
}
export function createProcessor(prdNm: PName | undefined, cd: number | undefined): Processor {
    return (w: SvLayoutWidgetList, i: number) => process(w, i, prdNm, cd);
}
export type Processor = (w: SvLayoutWidgetList, i: number) => JSX.Element | null;