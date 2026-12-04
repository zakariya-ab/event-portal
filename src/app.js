import {
  CATEGORIES,
  events,
  formatDateFr,
  getDateBadge,
  getDisplayableEvents,
  validateEvents,
} from "./events.js";

/**
 * Valeur de filtre qui affiche toutes les catégories.
 * @type {string}
 */
export const ALL_CATEGORIES = "Tous";

const CATEGORY_SLUGS = {
  Atelier: "atelier",
  Conférence: "conference",
  Concours: "concours",
  "Vie du Master": "vie-du-master",
};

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

/**
 * Nom de classe CSS sûr pour une catégorie, par ex. "Conférence" → "conference".
 *
 * @param {string} category Catégorie de l'événement.
 * @returns {string} Identifiant de catégorie, ou "autre" si elle est inconnue.
 */
export function getCategorySlug(category) {
  return Object.hasOwn(CATEGORY_SLUGS, category) ? CATEGORY_SLUGS[category] : "autre";
}

function createElement(doc, tagName, className, text) {
  const element = doc.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createVisuallyHidden(doc, text) {
  return createElement(doc, "span", "visually-hidden", text);
}

function buildDateBadge(dateString, doc) {
  const time = createElement(doc, "time", "date-badge");
  time.dateTime = dateString;

  const badge = getDateBadge(dateString);
  if (!badge) {
    time.textContent = dateString;
    return time;
  }

  const day = createElement(doc, "span", "date-badge__day", badge.day);
  const month = createElement(doc, "span", "date-badge__month", badge.month);
  day.setAttribute("aria-hidden", "true");
  month.setAttribute("aria-hidden", "true");
  time.append(day, month, createVisuallyHidden(doc, formatDateFr(dateString)));
  return time;
}

/**
 * Construit la carte d'un événement : badge de date (jour et mois), titre,
 * lieu et étiquette de catégorie. Uniquement avec textContent.
 *
 * @param {import("./events.js").PortalEvent} event Événement à afficher.
 * @param {Document} [doc] Document utilisé pour créer les éléments.
 * @returns {HTMLLIElement} Élément `<li>` contenant un `<article>`.
 */
export function buildEventCard(event, doc = globalThis.document) {
  const item = createElement(doc, "li", "event-item");
  item.dataset.id = event.id;

  const slug = getCategorySlug(event.category);
  const titleId = `event-${event.id}-title`;

  const article = createElement(doc, "article", `event-card event-card--${slug}`);
  article.setAttribute("aria-labelledby", titleId);

  const title = createElement(doc, "h3", "event-title", event.title);
  title.id = titleId;

  const place = createElement(doc, "p", "event-place");
  place.append(createVisuallyHidden(doc, "Lieu : "), event.place);

  const tag = createElement(doc, "p", `event-tag event-tag--${slug}`);
  tag.append(createVisuallyHidden(doc, "Catégorie : "), event.category);

  const body = createElement(doc, "div", "event-body");
  body.append(title, place, tag);

  article.append(buildDateBadge(event.date, doc), body);
  item.append(article);
  return item;
}

/**
 * Construit un bouton de filtre (pastille) avec son état `aria-pressed`.
 *
 * @param {string} category Catégorie filtrée, ou `ALL_CATEGORIES`.
 * @param {boolean} isActive `true` si ce filtre est sélectionné.
 * @param {(category: string) => void} onSelect Appelé au clic.
 * @param {Document} [doc] Document utilisé pour créer les éléments.
 * @returns {HTMLButtonElement} Bouton prêt à être inséré.
 */
export function buildFilterButton(category, isActive, onSelect, doc = globalThis.document) {
  const button = createElement(doc, "button", "filter-pill", category);
  button.type = "button";
  button.dataset.category = category;
  button.setAttribute("aria-pressed", String(isActive));
  button.setAttribute("aria-controls", "events-list");
  button.addEventListener("click", () => onSelect(category));
  return button;
}

/**
 * Met à jour `aria-pressed` sur les boutons de filtre selon la catégorie active.
 *
 * @param {HTMLButtonElement[]} buttons Boutons créés par {@link buildFilterButton}.
 * @param {string} activeCategory Catégorie sélectionnée.
 * @returns {void}
 */
export function updateFilterState(buttons, activeCategory) {
  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button.dataset.category === activeCategory));
  }
}

/**
 * Construit le message affiché quand aucun événement ne correspond.
 *
 * @param {string} category Catégorie active.
 * @param {(() => void) | undefined} onShowAll Action du bouton
 *   « Voir tous les événements » (absent pour le filtre « Tous »).
 * @param {Document} [doc] Document utilisé pour créer les éléments.
 * @returns {HTMLLIElement} Élément `<li>` de l'état vide.
 */
export function buildEmptyState(category, onShowAll, doc = globalThis.document) {
  const item = createElement(doc, "li", "empty-state");
  const isFiltered = category !== ALL_CATEGORIES && typeof onShowAll === "function";

  item.append(
    createElement(
      doc,
      "p",
      "empty-state__title",
      isFiltered
        ? `Aucun événement « ${category} » pour le moment.`
        : "Aucun événement prévu pour le moment."
    ),
    createElement(
      doc,
      "p",
      "empty-state__hint",
      isFiltered
        ? "Revenez bientôt : le programme est mis à jour au fil de l'année."
        : "Revenez bientôt pour découvrir le programme."
    )
  );

  if (isFiltered) {
    const button = createElement(doc, "button", "empty-state__action", "Voir tous les événements");
    button.type = "button";
    button.addEventListener("click", () => onShowAll());
    item.append(button);
  }

  return item;
}

/**
 * Affiche une liste d'événements, ou l'état vide, et met à jour le compteur.
 *
 * @param {{
 *   listEl: HTMLElement,
 *   countEl?: HTMLElement | null,
 *   eventList: import("./events.js").PortalEvent[],
 *   category?: string,
 *   onShowAll?: () => void,
 *   doc?: Document,
 * }} target Éléments cibles, événements et filtre actif.
 * @returns {void}
 */
export function renderEvents({
  listEl,
  countEl,
  eventList,
  category = ALL_CATEGORIES,
  onShowAll,
  doc = globalThis.document,
}) {
  if (countEl) {
    countEl.textContent = formatEventCount(eventList.length);
  }

  if (eventList.length === 0) {
    listEl.replaceChildren(buildEmptyState(category, onShowAll, doc));
    return;
  }

  listEl.replaceChildren(...eventList.map((event) => buildEventCard(event, doc)));
}

function init() {
  const listEl = document.getElementById("events-list");
  const filtersEl = document.getElementById("category-filters");
  const countEl = document.getElementById("events-count");
  if (!listEl) return;

  const problems = validateEvents(events);
  if (problems.length > 0) {
    console.warn("Événements ignorés ou incomplets :", problems);
  }

  const allEvents = getDisplayableEvents(events);
  const buttons = [ALL_CATEGORIES, ...CATEGORIES].map((category) =>
    buildFilterButton(category, category === ALL_CATEGORIES, select)
  );
  filtersEl?.replaceChildren(...buttons);

  function select(category) {
    updateFilterState(buttons, category);
    renderEvents({
      listEl,
      countEl,
      eventList: filterByCategory(allEvents, category),
      category,
      onShowAll: () => {
        select(ALL_CATEGORIES);
        buttons[0].focus();
      },
    });
  }

  select(ALL_CATEGORIES);
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", init);
}
