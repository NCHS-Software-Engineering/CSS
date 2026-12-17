"use client";
import { AdvancedNetMap } from "@beanthealien/net";
import { StyleBoth, StyleColor, StyleImg, WeatherData, FStyleGuide, OnlyRouteTo, EventDetail, __Widget, SvLayoutWidgetList } from "./server/server";
import { Database } from "./types/Database";
import { Sched } from "./types/Sched";
type DB<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];

interface Res<T = string> {
    success: boolean;
    message: T;
}
interface Room {
    room: string;
}
export interface Route {
    weather: { weather: WeatherData };
    roomCookie: string;
    sched: [Room, Res<Sched[]>];
    defweek: [Room, Res<never[]>];
    cal: [Room, Res<never[]>];
}
interface UInfo {
    email: string;
    password: string;
}
export interface UserRoute {
    signup: [UInfo & { only?: OnlyRouteTo }, Res];
    signin: [UInfo, Res];
    amok: { ok: boolean };
}
export interface AdminRoute {
    updateall: Res;
    rooms: Res<string[]>;
    sched: [{ schedules: Sched[] }, Res];
    defweek: [{ defaultWeek: never[] }, Res];
    cal: [{ calendar: never[] }, Res];
    put: [Room & { schedule?: Sched[] }, Res];
    drop: [Room, Res];
    ren: [Room & { name: string }, Res];
    export: [{ fmt?: "json" | "csv" }, Res<[DB<"sched">, DB<"users">, DB<"event">, DB<"format">, DB<"req">, DB<"widget">]>];
    escalate: [{ email: string, token: string, method: "accept" | "deny" }, Res];
}
export interface FormatRoute {
    peek: [Room, Res<DB<"format">>];
    put: [Room & { style: FStyleGuide }, Res];
    create: [Room & { style: FStyleGuide }, Res];
    drop: [Room, Res];
    every: Res<DB<"format">[]>;
}
export interface EventRoute {
    all: Res<DB<"event">[]>;
    at: [{ index: number }, Res<DB<"event">[]>];
    named: [{ name: string }, Res<DB<"event">[]>];
    gen: [EventDetail, Res];
    drop: [{ name: string }, Res];
    upder: [EventDetail, Res];
}
export interface CookieRoute {
    getroomcookie: Res<Room>;
    signroomcookie: [Room, never];
    hascookie: { result: boolean };
}
export interface WidgetRoute {
    view: [Room, Res<(Omit<DB<"widget">, "widget"> & { widget: SvLayoutWidgetList[] })[]>];
    make: [Room & __Widget, Res];
    dust: [Room & __Widget, Res];
    eat: [Room, Res];
    entropy: Res<DB<"widget">[]>;
    suggest: [{ input: string }, Res<string[]>];
}
export const map = new AdvancedNetMap<Route>("http://localhost:3001/");
export const cookieMap = map.fork<CookieRoute>("cookies/");
export const usrRoute = map.fork<UserRoute>("user/");
export const adminRoute = map.fork<AdminRoute>("admin/");
export const fmtRoute = map.fork<FormatRoute>("format/");
export const eventRoute = map.fork<EventRoute>("event/");
export const widgetRoute = map.fork<WidgetRoute>("widget/");