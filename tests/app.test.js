import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ALL_CATEGORIES,
  buildEmptyState,
  buildEventCard,
  buildFilterButton,
  filterByCategory,
  formatEventCount,
  getCategorySlug,
  renderEvents,
  updateFilterState,
} from "../src/app.js";
import { CATEGORIES, events } from "../src/events.js";
import { createFakeDocument, findAll, findByClass } from "./fake-dom.js";

const sample = {
  id: "evt-1",
  title: "Atelier <b>test</b>",
  date: "2027-01-15",
  place: "Salle 1",
  category: "Atelier",
};

describe("filterByCategory", () => {
  it("keeps only the events of the chosen category", () => {
    const ateliers = filterByCategory(events, "Atelier");
    assert.equal(ateliers.length, 2);
    assert.ok(ateliers.every((e) => e.category === "Atelier"));
    assert.equal(filterByCategory(events, "Concours").length, 1);
  });

  it("returns a copy of everything for Tous, null or undefined", () => {
    for (const category of [ALL_CATEGORIES, null, undefined]) {
      const all = filterByCategory(events, category);
      assert.deepEqual(all, events);
      assert.notEqual(all, events);
    }
  });

  it("returns an empty list for an empty or unknown category", () => {
    assert.deepEqual(filterByCategory(events, ""), []);
    assert.deepEqual(filterByCategory(events, "Sport"), []);
  });

  it("handles an empty list", () => {
    assert.deepEqual(filterByCategory([], "Atelier"), []);
    assert.deepEqual(filterByCategory([], ALL_CATEGORIES), []);
  });
});

describe("formatEventCount", () => {
  it("uses singular for 0 and 1 and plural above", () => {
    assert.equal(formatEventCount(0), "0 événement à venir");
    assert.equal(formatEventCount(1), "1 événement à venir");
    assert.equal(formatEventCount(6), "6 événements à venir");
  });
});

describe("buildEventCard", () => {
  it("shows title, place, category and a French date", () => {
    const card = buildEventCard(sample, createFakeDocument());
    const text = card.textContent;
    assert.ok(text.includes("Salle 1"));
    assert.ok(text.includes("Atelier"));
    assert.ok(text.includes("15 janvier 2027"));
    assert.equal(card.dataset.id, "evt-1");
  });

  it("keeps markup in titles as plain text", () => {
    const card = buildEventCard(sample, createFakeDocument());
    assert.ok(card.textContent.includes("Atelier <b>test</b>"));
  });

  it("puts the ISO date in the badge's time element", () => {
    const card = buildEventCard(sample, createFakeDocument());
    const times = findByClass(card, "date-badge");
    assert.equal(times.length, 1);
    assert.equal(times[0].tagName, "TIME");
    assert.equal(times[0].dateTime, "2027-01-15");
  });
});

describe("renderEvents", () => {
  it("renders one card per event and updates the counter", () => {
    const doc = createFakeDocument();
    const listEl = doc.createElement("ul");
    const countEl = doc.createElement("p");
    renderEvents({ listEl, countEl, eventList: events, doc });
    assert.equal(listEl.children.length, events.length);
    assert.equal(countEl.textContent, "6 événements à venir");
  });

  it("shows an empty state for an empty list", () => {
    const doc = createFakeDocument();
    const listEl = doc.createElement("ul");
    renderEvents({ listEl, countEl: null, eventList: [], doc });
    assert.equal(listEl.children.length, 1);
    assert.equal(listEl.children[0].className, "empty-state");
  });
});

describe("buildEventCard layout", () => {
  const doc = createFakeDocument();
  const card = buildEventCard(sample, doc);
  const article = card.children[0];

  it("wraps the card in an article labelled by its h3 title", () => {
    assert.equal(card.tagName, "LI");
    assert.equal(article.tagName, "ARTICLE");
    const [title] = findAll(article, (el) => el.tagName === "H3");
    assert.equal(title.id, "event-evt-1-title");
    assert.equal(article.getAttribute("aria-labelledby"), title.id);
  });

  it("shows day and month in the badge and the full date for screen readers", () => {
    const [badge] = findByClass(card, "date-badge");
    assert.equal(findByClass(badge, "date-badge__day")[0].textContent, "15");
    assert.equal(findByClass(badge, "date-badge__month")[0].textContent, "janv.");
    assert.equal(findByClass(badge, "date-badge__day")[0].getAttribute("aria-hidden"), "true");
    assert.equal(findByClass(badge, "visually-hidden")[0].textContent, "15 janvier 2027");
  });

  it("writes the category name in a coloured tag", () => {
    const [tag] = findByClass(card, "event-tag");
    assert.ok(tag.className.includes("event-tag--atelier"));
    assert.equal(tag.textContent, "Catégorie : Atelier");
  });

  it("falls back to the raw date when it cannot be parsed", () => {
    const broken = buildEventCard({ ...sample, date: "2027-02-30" }, doc);
    const [badge] = findByClass(broken, "date-badge");
    assert.equal(badge.textContent, "2027-02-30");
  });
});

describe("getCategorySlug", () => {
  it("maps each category to a CSS-safe slug", () => {
    assert.deepEqual(CATEGORIES.map(getCategorySlug), [
      "atelier",
      "conference",
      "concours",
      "vie-du-master",
    ]);
  });

  it("returns 'autre' for empty, unknown or inherited names", () => {
    assert.equal(getCategorySlug(""), "autre");
    assert.equal(getCategorySlug("Sport"), "autre");
    assert.equal(getCategorySlug("toString"), "autre");
    assert.equal(getCategorySlug(undefined), "autre");
  });
});

describe("buildFilterButton and updateFilterState", () => {
  it("builds a real button with aria-pressed and calls back on click", () => {
    const selected = [];
    const button = buildFilterButton("Concours", false, (c) => selected.push(c), createFakeDocument());
    assert.equal(button.tagName, "BUTTON");
    assert.equal(button.type, "button");
    assert.equal(button.textContent, "Concours");
    assert.equal(button.getAttribute("aria-pressed"), "false");
    assert.equal(button.getAttribute("aria-controls"), "events-list");
    button.click();
    assert.deepEqual(selected, ["Concours"]);
  });

  it("marks exactly one button as pressed", () => {
    const doc = createFakeDocument();
    const buttons = [ALL_CATEGORIES, ...CATEGORIES].map((c) =>
      buildFilterButton(c, c === ALL_CATEGORIES, () => {}, doc)
    );
    updateFilterState(buttons, "Conférence");
    assert.deepEqual(
      buttons.map((b) => b.getAttribute("aria-pressed")),
      ["false", "false", "true", "false", "false"]
    );
  });

  it("presses nothing for an empty or unknown category", () => {
    const doc = createFakeDocument();
    const buttons = CATEGORIES.map((c) => buildFilterButton(c, true, () => {}, doc));
    updateFilterState(buttons, "");
    assert.ok(buttons.every((b) => b.getAttribute("aria-pressed") === "false"));
  });
});

describe("buildEmptyState", () => {
  it("offers to show everything when a category has no events", () => {
    let shown = 0;
    const state = buildEmptyState("Concours", () => shown++, createFakeDocument());
    assert.ok(state.textContent.includes("Aucun événement « Concours » pour le moment."));
    const [button] = findAll(state, (el) => el.tagName === "BUTTON");
    assert.equal(button.textContent, "Voir tous les événements");
    button.click();
    assert.equal(shown, 1);
  });

  it("has no button when nothing is filtered", () => {
    const state = buildEmptyState(ALL_CATEGORIES, () => {}, createFakeDocument());
    assert.ok(state.textContent.includes("Aucun événement prévu pour le moment."));
    assert.equal(findAll(state, (el) => el.tagName === "BUTTON").length, 0);
  });
});

describe("renderEvents with a filter", () => {
  it("shows the filtered empty state when a category has no events", () => {
    const doc = createFakeDocument();
    const listEl = doc.createElement("ul");
    const countEl = doc.createElement("p");
    renderEvents({
      listEl,
      countEl,
      eventList: filterByCategory([], "Concours"),
      category: "Concours",
      onShowAll: () => {},
      doc,
    });
    assert.equal(countEl.textContent, "0 événement à venir");
    assert.ok(listEl.textContent.includes("« Concours »"));
  });
});
