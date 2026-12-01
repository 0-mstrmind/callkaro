import { env } from "../../core/config/env.js";
import type { TriggerTimeWindow } from "./callkaro.types.js";

function padHour(hour: number): string {
  return String(hour).padStart(2, "0");
}

export function getCurrentISTHour(): number {
  const istString = new Date().toLocaleString("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    hour12: false,
  });
  return Number(istString) % 24;
}

export function parseCallingWindow(callingWindow?: string): TriggerTimeWindow {
  const match = callingWindow?.match(/(\d{2}):(\d{2})-(\d{2}):(\d{2})/);
  if (match) {
    const startHour = Number(match[1]);
    const startMinute = match[2];
    const endHour = Number(match[3]);
    const endMinute = match[4];
    return {
      min_trigger_time: `${padHour(startHour)}:${startMinute}`,
      max_trigger_time: `${padHour(endHour)}:${endMinute}`,
      startHour,
      endHour,
    };
  }

  return {
    min_trigger_time: `${padHour(env.CALLING_WINDOW_START_HOUR)}:00`,
    max_trigger_time: `${padHour(env.CALLING_WINDOW_END_HOUR)}:00`,
    startHour: env.CALLING_WINDOW_START_HOUR,
    endHour: env.CALLING_WINDOW_END_HOUR,
  };
}

export function isWithinCallingWindowIST(callingWindow?: string): boolean {
  const currentHour = getCurrentISTHour();
  const { startHour, endHour } = parseCallingWindow(callingWindow);
  return currentHour >= startHour && currentHour < endHour;
}
