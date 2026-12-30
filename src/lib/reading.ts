export function minutes(content: unknown) {
  let count = 0;
  JSON.stringify(content, (key, value) => {
    if (key === "text" && typeof value === "string")
      count += value.match(/\S+/g)?.length ?? 0;
    return value;
  });
  return Math.max(1, Math.ceil(count / 220));
}
export function tags(value: string) {
  return Array.from(
    new Set(
      value
        .split(",")
        .map((t) => t.trim().replace(/^#/, "").slice(0, 36))
        .filter(Boolean),
    ),
  ).slice(0, 10);
}
