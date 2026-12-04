/**
 * @typedef {Object} PortalEvent
 * @property {string} id Identifiant unique, par ex. "atelier-git-github".
 * @property {string} title Titre affiché sur la carte.
 * @property {string} date Date au format ISO "AAAA-MM-JJ".
 * @property {string} place Lieu de l'événement.
 * @property {string} category L'une des valeurs de {@link CATEGORIES}.
 */

/**
 * Catégories autorisées, dans l'ordre d'affichage des filtres.
 * @type {readonly string[]}
 */
export const CATEGORIES = Object.freeze([
  "Atelier",
  "Conférence",
  "Concours",
  "Vie du Master",
]);

// Exemples : les dates et les lieux ci-dessous sont fictifs et doivent être
// remplacés par les dates et salles officielles du Master Génie Logiciel (FSA).
/** @type {PortalEvent[]} */
export const events = [
  {
    id: "atelier-git-github",
    title: "Atelier Git et GitHub pour débuter",
    date: "2027-01-20",
    place: "Salle de TP 2",
    category: "Atelier",
  },
  {
    id: "atelier-cloud-cicd",
    title: "Atelier Cloud Computing : déployer avec CI/CD",
    date: "2027-02-10",
    place: "Salle de TP 1",
    category: "Atelier",
  },
  {
    id: "conference-devops",
    title: "Conférence DevOps et qualité logicielle",
    date: "2027-13-03",
    place: "Amphithéâtre A",
    category: "Conférence",
  },
  {
    id: "hackathon-genie-logiciel",
    title: "Hackathon Génie Logiciel",
    date: "2027-04-16",
    place: "Salle polyvalente",
    category: "Concours",
  },
  {
    id: "journee-portes-ouvertes",
    title: "Journée portes ouvertes du Master",
    date: "2027-05-08",
    place: "Hall principal",
    category: "Vie du Master",
  },
  {
    id: "soutenance-mini-projets",
    title: "Soutenance des mini-projets Cloud",
    date: "2027-06-15",
    place: "Amphithéâtre B",
    category: "Vie du Master",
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

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Valide un événement et renvoie la liste des problèmes trouvés.
 *
 * En mode strict (par défaut), `id` et `category` sont obligatoires.
 * En mode non strict, ils ne sont vérifiés que s'ils sont présents.
 *
 * @param {unknown} event Événement à valider.
 * @param {{ strict?: boolean }} [options]
 * @returns {string[]} Messages d'erreur en français ; liste vide = valide.
 */
export function validateEvent(event, { strict = true } = {}) {
  if (!event || typeof event !== "object" || Array.isArray(event)) {
    return ["L'événement doit être un objet."];
  }

  const errors = [];

  if (strict || event.id !== undefined) {
    if (!isNonEmptyString(event.id)) {
      errors.push("L'identifiant est obligatoire.");
    }
  }

  if (!isNonEmptyString(event.title)) {
    errors.push("Le titre est obligatoire.");
  }

  if (!isNonEmptyString(event.place)) {
    errors.push("Le lieu est obligatoire.");
  }

  if (!isNonEmptyString(event.date)) {
    errors.push("La date est obligatoire.");
  } else if (!isValidIsoDate(event.date)) {
    errors.push(
      `La date "${event.date}" n'est pas une date valide au format AAAA-MM-JJ.`
    );
  }

  if (strict || event.category !== undefined) {
    if (!isNonEmptyString(event.category)) {
      errors.push("La catégorie est obligatoire.");
    } else if (!CATEGORIES.includes(event.category)) {
      errors.push(`La catégorie "${event.category}" est inconnue.`);
    }
  }

  return errors;
}

/**
 * Indique si un événement est valide (titre, lieu et date corrects).
 * Repose sur {@link validateEvent} en mode non strict : `id` et `category`
 * sont vérifiés seulement s'ils sont fournis.
 *
 * @param {unknown} event Événement à vérifier.
 * @returns {boolean} `true` si aucune erreur n'est trouvée.
 */
export function isValidEvent(event) {
  return validateEvent(event, { strict: false }).length === 0;
}

/**
 * Valide une liste complète d'événements en mode strict et vérifie que
 * chaque identifiant n'apparaît qu'une fois.
 *
 * @param {unknown} eventList Liste à valider.
 * @returns {string[]} Messages d'erreur ; liste vide = toute la liste est valide.
 */
export function validateEvents(eventList) {
  if (!Array.isArray(eventList)) {
    return ["La liste d'événements doit être un tableau."];
  }

  const errors = [];
  const seenIds = new Set();
  const reportedIds = new Set();

  eventList.forEach((event, index) => {
    const label = isNonEmptyString(event?.id)
      ? `Événement ${index + 1} (${event.id})`
      : `Événement ${index + 1}`;

    for (const message of validateEvent(event)) {
      errors.push(`${label} : ${message}`);
    }

    if (isNonEmptyString(event?.id)) {
      if (seenIds.has(event.id) && !reportedIds.has(event.id)) {
        errors.push(`L'identifiant "${event.id}" est utilisé plusieurs fois.`);
        reportedIds.add(event.id);
      }
      seenIds.add(event.id);
    }
  });

  return errors;
}

/**
 * Trie des événements par date, puis par titre, sans modifier la liste reçue.
 *
 * @param {PortalEvent[]} eventList Événements à trier.
 * @returns {PortalEvent[]} Nouvelle liste triée.
 */
export function sortEventsByDate(eventList) {
  return [...eventList].sort((a, b) => {
    if (a.date < b.date) return -1;
    if (a.date > b.date) return 1;
    return a.title.localeCompare(b.title);
  });
}

/**
 * Prépare les événements à afficher : garde ceux qui sont valides en mode
 * strict, ignore les doublons d'identifiant (la première occurrence est
 * conservée) et trie le résultat par date.
 *
 * @param {unknown[]} eventList Événements bruts.
 * @returns {PortalEvent[]} Événements affichables, triés par date.
 */
export function getDisplayableEvents(eventList) {
  if (!Array.isArray(eventList)) {
    return [];
  }

  const seenIds = new Set();
  const displayable = [];

  for (const event of eventList) {
    if (validateEvent(event).length > 0 || seenIds.has(event.id)) {
      continue;
    }
    seenIds.add(event.id);
    displayable.push(event);
  }

  return sortEventsByDate(displayable);
}

const FRENCH_DATE_FORMAT = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * Formate une date ISO "AAAA-MM-JJ" en français, par ex. "15 janvier 2027".
 *
 * @param {string} dateString Date au format ISO.
 * @returns {string} Date en français, ou la valeur reçue si elle est invalide.
 */
export function formatDateFr(dateString) {
  if (!isValidIsoDate(dateString)) {
    return dateString;
  }

  const [year, month, day] = dateString.split("-").map(Number);
  return FRENCH_DATE_FORMAT.format(new Date(Date.UTC(year, month - 1, day)));
}

const BADGE_DAY_FORMAT = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  timeZone: "UTC",
});

const BADGE_MONTH_FORMAT = new Intl.DateTimeFormat("fr-FR", {
  month: "short",
  timeZone: "UTC",
});

/**
 * Découpe une date ISO en jour et mois abrégé pour le badge d'une carte,
 * par ex. "2027-01-20" → { day: "20", month: "janv." }.
 *
 * @param {string} dateString Date au format ISO "AAAA-MM-JJ".
 * @returns {{ day: string, month: string } | null} `null` si la date est invalide.
 */
export function getDateBadge(dateString) {
  if (!isValidIsoDate(dateString)) {
    return null;
  }

  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return {
    day: BADGE_DAY_FORMAT.format(date),
    month: BADGE_MONTH_FORMAT.format(date),
  };
}
