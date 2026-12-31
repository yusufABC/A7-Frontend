/** Split the stored `HH:MM-HH:MM` value into two time-input values. */
export function splitPreferredHours(value: string): [string, string] {
  if (!value) return ["", ""];
  const [start = "", end = ""] = value.split("-");
  return [start, end];
}

/** Join two time-input values; both empty means "not specified". */
export function joinPreferredHours(start: string, end: string): string {
  if (!start && !end) return "";
  return `${start}-${end}`;
}
