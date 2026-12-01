export const TIME_SLOTS: string[] = ['09:30 AM', '10:00 AM', '11:15 AM', '04:00 PM', '05:30 PM'];

export function slotToMinutes(slot: string): number {
    const [time, period] = slot.split(" ");
    const [h, m] = time.split(":").map(Number);
    const hours = (h % 12) + (period === "PM" ? 12 : 0);
    return hours * 60 + m;
}

// Current date (YYYY-MM-DD) and minutes since midnight, in Kuwait time
export function kuwaitNow(): { date: string; minutes: number } {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kuwait",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).formatToParts(new Date());

    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";

    return {
        date: `${get("year")}-${get("month")}-${get("day")}`,
        minutes: Number(get("hour")) * 60 + Number(get("minute")),
    };
}