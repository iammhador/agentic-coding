export { cn } from "cn"

/** The 11-character id of a YouTube link (watch, youtu.be, live, shorts, embed), or undefined. */
export const ytId = (url: string) => url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/)?.[1]
