import {
  events,
  formatDateFr,
  isValidEvent,
  sortEventsByDate,
} from "./events.js";

function renderEvents() {
  const listEl = document.getElementById("events-list");
  const countEl = document.getElementById("events-count");
  if (!listEl) return;

  const validEvents = sortEventsByDate(events.filter(isValidEvent));

  if (countEl) {
    countEl.textContent = validEvents.length <= 1
      ? `${validEvents.length} événement à venir`
      : `${validEvents.length} événements à venir`;
  }

  listEl.replaceChildren();

  if (validEvents.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "Aucun événement prévu pour le moment.";
    listEl.appendChild(empty);
    return;
  }

  for (const event of validEvents) {
    const item = document.createElement("li");
    item.className = "event-card";

    const dateEl = document.createElement("time");
    dateEl.className = "event-date";
    dateEl.dateTime = event.date;
    dateEl.textContent = formatDateFr(event.date);

    const detailsEl = document.createElement("div");
    detailsEl.className = "event-details";

    const titleEl = document.createElement("h2");
    titleEl.className = "event-title";
    titleEl.textContent = event.title;

    const placeEl = document.createElement("p");
    placeEl.className = "event-place";
    placeEl.textContent = event.place;

    detailsEl.append(titleEl, placeEl);
    item.append(dateEl, detailsEl);
    listEl.appendChild(item);
  }
}

document.addEventListener("DOMContentLoaded", renderEvents);
