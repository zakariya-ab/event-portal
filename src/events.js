export const events = [
  {
    title: "Cloud & CI/CD Workshop",
    date: "2026-12-12",
    place: "Room B204",
  },
  {
    title: "Campus Hackathon Kickoff",
    date: "2026-12-04",
    place: "Main Auditorium",
  },
  {
    title: "Winter Project Showcase",
    date: "2027-01-15",
    place: "Innovation Lab",
  },
  {
    title: "Open Source Coffee Morning",
    date: "2026-12-19",
    place: "Student Lounge",
  },
  {
    title: "Web Accessibility Seminar",
    date: "2027-01-08",
    place: "Lecture Hall A",
  },
  {
    title: "Web Accessibility Seminar",
    date: "2027-01-08",
    place: "Lecture Hall A",
  },
];

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(dateString) {
  if (typeof dateString !== "string" || !DATE_PATTERN.test(dateString)) {
    return false;
  }

  const [year, month, day] = dateString.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  parsed.setUTCFullYear(year);

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export function isValidEvent(event) {
  if (!event || typeof event !== "object") {
    return false;
  }

  const hasValidTitle =
    typeof event.title === "string" && event.title.trim().length > 0;
  const hasValidPlace =
    typeof event.place === "string" && event.place.trim().length > 0;

  return hasValidTitle && hasValidPlace && isValidIsoDate(event.date);
}

export function sortEventsByDate(eventList) {
  return [...eventList].sort((a, b) => {
    if (a.date < b.date) return -1;
    if (a.date > b.date) return 1;
    return a.title.localeCompare(b.title);
  });
}
