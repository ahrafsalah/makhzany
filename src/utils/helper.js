
const uId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
const r3 = (n) => Math.round((Number(n) || 0) * 1000) / 1000
const copy = (o) => JSON.parse(JSON.stringify(o))
const DAY = 864e5

const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const dtf = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
const df = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'short', year: 'numeric' })
const fmt = n => nf.format(Number(n) || 0)
const dt = t => dtf.format(new Date(t))
const dOnly = s => df.format(new Date(s + 'T12:00:00'))
export const startOfDay = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime() }
export const pad = n => String(n).padStart(2, '0')
export const toDateStr = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` }
export const toLocalInput = t => { const d = new Date(t); return `${toDateStr(t)}T${pad(d.getHours())}:${pad(d.getMinutes())}` }
const qtyFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 })
export const fmtQty = n => qtyFormat.format(Number(n) || 0)
export { uId, r3, copy, DAY, fmt, dt, df, dOnly }