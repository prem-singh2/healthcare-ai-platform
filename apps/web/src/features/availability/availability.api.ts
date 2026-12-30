import { requestData } from "@/lib/api/request";

export const WEEKDAYS = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
] as const;

export type Weekday = (typeof WEEKDAYS)[number];

export type TimeWindow = { startMinute: number; endMinute: number };

export type WeeklySchedule = TimeWindow & { dayOfWeek: Weekday };

export type AvailabilityException = {
  date: string;
  type: "CLOSED" | "CUSTOM_HOURS";
  reason: string | null;
  windows: TimeWindow[];
};

export type Availability = {
  timezone: string;
  schedules: WeeklySchedule[];
  exceptions: AvailabilityException[];
};

export function getAvailability() {
  return requestData<Availability>("/api/availability");
}

export function saveWeeklySchedule(schedules: WeeklySchedule[]) {
  return requestData("/api/availability/weekly", {
    method: "PUT",
    body: { schedules },
  });
}

export function saveException(
  date: string,
  body:
    | { type: "CLOSED"; reason?: string }
    | { type: "CUSTOM_HOURS"; reason?: string; windows: TimeWindow[] },
) {
  return requestData(`/api/availability/exceptions/${date}`, {
    method: "PUT",
    body,
  });
}

export function deleteException(date: string) {
  return requestData(`/api/availability/exceptions/${date}`, {
    method: "DELETE",
  });
}

/** 540 -> "09:00". The end of the day (1440) is shown as "00:00". */
export function toTime(minute: number) {
  const hours = String(Math.floor(minute / 60) % 24).padStart(2, "0");
  return `${hours}:${String(minute % 60).padStart(2, "0")}`;
}

/** "09:00" -> 540. As an end time, "00:00" means midnight at the day's end. */
export function toMinute(time: string, isEnd = false) {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  const minute = hours * 60 + minutes;
  return isEnd && minute === 0 ? 1440 : minute;
}
