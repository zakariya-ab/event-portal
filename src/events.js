// Exemples : les dates et les lieux ci-dessous sont fictifs et doivent être
// remplacés par les dates et salles officielles du Master Génie Logiciel (FSA).
export const events = [
  {
    title: "Atelier Git et GitHub pour débuter",
    date: "2027-01-20",
    place: "Salle de TP 2",
  },
  {
    title: "Atelier Cloud Computing : déployer avec CI/CD",
    date: "2027-02-10",
    place: "Salle de TP 1",
  },
  {
    title: "Conférence DevOps et qualité logicielle",
    date: "2027-03-03",
    place: "Amphithéâtre A",
  },
  {
    title: "Hackathon Génie Logiciel",
    date: "2027-04-16",
    place: "Salle polyvalente",
  },
  {
    title: "Journée portes ouvertes du Master",
    date: "2027-05-08",
    place: "Hall principal",
  },
  {
    title: "Soutenance des mini-projets Cloud",
    date: "2027-06-15",
    place: "Amphithéâtre B",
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

const FRENCH_DATE_FORMAT = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

// Formate une date ISO "AAAA-MM-JJ" en français, par ex. "15 janvier 2027".
// Une date invalide est renvoyée telle quelle.
export function formatDateFr(dateString) {
  if (!isValidIsoDate(dateString)) {
    return dateString;
  }

  const [year, month, day] = dateString.split("-").map(Number);
  return FRENCH_DATE_FORMAT.format(new Date(Date.UTC(year, month - 1, day)));
}
