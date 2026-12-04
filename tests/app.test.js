import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ALL_CATEGORIES,
  buildEventCard,
  filterByCategory,
  formatEventCount,
  renderEvents,
} from "../src/app.js";
import { events } from "../src/events.js";
import { createFakeDocument, findByClass } from "./fake-dom.js";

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

  it("puts the ISO date in the time element's datetime", () => {
    const card = buildEventCard(sample, createFakeDocument());
    const times = findByClass(card, "event-date");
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
