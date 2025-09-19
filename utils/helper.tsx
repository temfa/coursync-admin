export function getCourseLevel(courseCode: string): string {
  // remove spaces and get first digit
  const match = courseCode.match(/\d/);
  if (!match) return "Unknown";

  const digit = parseInt(match[0], 10);
  return `${digit}00 Level`;
}
