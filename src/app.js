import { events, formatDateFr, getDisplayableEvents } from "./events.js";

/**
 * Valeur de filtre qui affiche toutes les catégories.
 * @type {string}
 */
export const ALL_CATEGORIES = "Tous";

/**
 * Garde les événements d'une catégorie. `ALL_CATEGORIES`, `null` ou
 * `undefined` renvoient tous les événements.
 *
 * @param {import("./events.js").PortalEvent[]} eventList Événements à filtrer.
 * @param {string | null | undefined} category Catégorie choisie.
 * @returns {import("./events.js").PortalEvent[]} Nouvelle liste filtrée.
 */
export function filterByCategory(eventList, category) {
  if (category === ALL_CATEGORIES || category === null || category === undefined) {
    return [...eventList];
  }
  return eventList.filter((event) => event.category === category);
}

/**
 * Texte du compteur d'événements, par ex. "3 événements à venir".
 *
 * @param {number} count Nombre d'événements affichés.
 * @returns {string} Libellé en français.
 */
export function formatEventCount(count) {
  return count <= 1
    ? `${count} événement à venir`
    : `${count} événements à venir`;
}

function createElement(doc, tagName, className, text) {
  const element = doc.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

/**
 * Construit l'élément d'une carte d'événement (uniquement avec textContent).
 *
 * @param {import("./events.js").PortalEvent} event Événement à afficher.
 * @param {Document} [doc] Document utilisé pour créer les éléments.
 * @returns {HTMLLIElement} Élément `<li>` prêt à être inséré.
 */
export function buildEventCard(event, doc = globalThis.document) {
  const item = createElement(doc, "li", "event-card");
  item.dataset.id = event.id;

  const dateEl = createElement(doc, "time", "event-date", formatDateFr(event.date));
  dateEl.dateTime = event.date;

  const detailsEl = createElement(doc, "div", "event-details");
  detailsEl.append(
    createElement(doc, "h2", "event-title", event.title),
    createElement(doc, "p", "event-place", event.place),
    createElement(doc, "p", "event-category", event.category)
  );

  item.append(dateEl, detailsEl);
  return item;
}

/**
 * Affiche une liste d'événements dans la page.
 *
 * @param {{
 *   listEl: HTMLElement,
 *   countEl?: HTMLElement | null,
 *   eventList: import("./events.js").PortalEvent[],
 *   doc?: Document,
 * }} target Éléments cibles et événements à afficher.
 * @returns {void}
 */
export function renderEvents({ listEl, countEl, eventList, doc = globalThis.document }) {
  if (countEl) {
    countEl.textContent = formatEventCount(eventList.length);
  }

  if (eventList.length === 0) {
    listEl.replaceChildren(
      createElement(doc, "li", "empty-state", "Aucun événement prévu pour le moment.")
    );
    return;
  }

  listEl.replaceChildren(...eventList.map((event) => buildEventCard(event, doc)));
}

function init() {
  const listEl = document.getElementById("events-list");
  if (!listEl) return;

  renderEvents({
    listEl,
    countEl: document.getElementById("events-count"),
    eventList: getDisplayableEvents(events),
  });
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", init);
}
