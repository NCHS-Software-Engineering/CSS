"use client";
import React from "react";
import { Props } from "../types/Props";
import ScText from "../comp/ScText";
import Ppr from "../defs/Ppr";
import { PropElem } from "../types/PropElem";

export default function Txbox({ id, row, col, width, height, config, text }: Props & { text: string }): PropElem {
    const crow = (row ?? 0) + 1;
    const ccol = (col ?? 0) + 1;
    const cwidth = width ?? 1;
    const cheight = height ?? 1;
    function split() {
        const lines = text.split(/\r?\n/);
        return lines.map((line, i) => <div key={`${id}-line-${i}`}>
            <ScText id={`${id}line${i}/${lines.length}`} justify="left" portionFilled={1} text={line} width={cwidth} height={cheight / lines.length}/>
        </div>);
    }
    return <Ppr props={{ width: cwidth, height: cheight, config, row: crow, col: ccol, id }}>
        <div style={{ width: "100%", height: "100%" }}>
            {split()}
        </div>
    </Ppr>;
}