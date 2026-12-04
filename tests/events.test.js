import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  CATEGORIES,
  events,
  formatDateFr,
  getDateBadge,
  getDisplayableEvents,
  isValidEvent,
  sortEventsByDate,
  validateEvent,
  validateEvents,
} from "../src/events.js";

describe("events portal data and helpers", () => {
  it("contains only valid events", () => {
    assert.ok(events.length > 0, "events list should not be empty");
    for (const event of events) {
      assert.equal(
        isValidEvent(event),
        true,
        `Expected event "${event.title}" (${event.date}) to be valid`
      );
    }
  });

  it("rejects impossible or malformed dates", () => {
    const impossibleDates = [
      "2026-02-29", // 2026 is not a leap year
      "2026-02-30",
      "2026-04-31",
      "2026-13-01",
      "2026-00-10",
      "2026-01-00",
      "2026/12/01",
      "01-12-2026",
      "not-a-date",
      "",
    ];

    for (const badDate of impossibleDates) {
      assert.equal(
        isValidEvent({ title: "Test Event", date: badDate, place: "Room 101" }),
        false,
        `Expected date "${badDate}" to be rejected`
      );
    }

    assert.equal(
      isValidEvent({ title: "Leap Day", date: "2024-02-29", place: "Hall" }),
      true
    );
  });

  it("rejects events with missing or blank title or place", () => {
    assert.equal(
      isValidEvent({ title: "   ", date: "2026-12-10", place: "Hall" }),
      false
    );
    assert.equal(
      isValidEvent({ title: "Seminar", date: "2026-12-10", place: "" }),
      false
    );
    assert.equal(isValidEvent(null), false);
  });

  it("sorts events chronologically by date without mutating the input", () => {
    const unsorted = [
      { title: "Event C", date: "2027-01-10", place: "Lab" },
      { title: "Event A", date: "2026-12-01", place: "Hall" },
      { title: "Event B", date: "2026-12-15", place: "Room 2" },
    ];

    const sorted = sortEventsByDate(unsorted);

    assert.deepEqual(
      sorted.map((e) => e.date),
      ["2026-12-01", "2026-12-15", "2027-01-10"]
    );
    assert.equal(unsorted[0].date, "2027-01-10");
  });

  it("formats ISO dates in French", () => {
    assert.equal(formatDateFr("2027-01-15"), "15 janvier 2027");
    assert.equal(formatDateFr("2027-03-01"), "1 mars 2027");
    assert.equal(formatDateFr("2027-12-31"), "31 décembre 2027");
    assert.equal(formatDateFr("2028-02-29"), "29 février 2028");

    for (const event of events) {
      assert.notEqual(formatDateFr(event.date), event.date);
    }

    assert.equal(formatDateFr("2027-13-01"), "2027-13-01");
    assert.equal(formatDateFr("not-a-date"), "not-a-date");
  });
});

const validEvent = {
  id: "evt-1",
  title: "Atelier test",
  date: "2027-01-15",
  place: "Salle 1",
  category: "Atelier",
};

describe("validateEvent", () => {
  it("returns an empty list for a valid event", () => {
    assert.deepEqual(validateEvent(validEvent), []);
  });

  it("accepts every known category", () => {
    for (const category of CATEGORIES) {
      assert.deepEqual(validateEvent({ ...validEvent, category }), []);
    }
  });

  it("rejects values that are not objects", () => {
    for (const value of [null, undefined, "event", 42, []]) {
      assert.deepEqual(validateEvent(value), ["L'événement doit être un objet."]);
    }
  });

  it("reports a missing or blank id", () => {
    assert.deepEqual(validateEvent({ ...validEvent, id: undefined }), [
      "L'identifiant est obligatoire.",
    ]);
    assert.deepEqual(validateEvent({ ...validEvent, id: "  " }), [
      "L'identifiant est obligatoire.",
    ]);
  });

  it("reports blank title and place", () => {
    assert.deepEqual(validateEvent({ ...validEvent, title: "", place: " " }), [
      "Le titre est obligatoire.",
      "Le lieu est obligatoire.",
    ]);
  });

  it("distinguishes a missing date from an impossible one", () => {
    assert.deepEqual(validateEvent({ ...validEvent, date: "" }), [
      "La date est obligatoire.",
    ]);
    assert.deepEqual(validateEvent({ ...validEvent, date: "2027-02-30" }), [
      'La date "2027-02-30" n\'est pas une date valide au format AAAA-MM-JJ.',
    ]);
  });

  it("rejects an empty, missing or unknown category", () => {
    assert.deepEqual(validateEvent({ ...validEvent, category: "" }), [
      "La catégorie est obligatoire.",
    ]);
    assert.deepEqual(validateEvent({ ...validEvent, category: undefined }), [
      "La catégorie est obligatoire.",
    ]);
    assert.deepEqual(validateEvent({ ...validEvent, category: "Sport" }), [
      'La catégorie "Sport" est inconnue.',
    ]);
    assert.deepEqual(validateEvent({ ...validEvent, category: "atelier" }), [
      'La catégorie "atelier" est inconnue.',
    ]);
  });

  it("reports every problem at once", () => {
    assert.equal(validateEvent({}).length, 5);
  });

  it("only requires id and category in strict mode", () => {
    const legacy = { title: "Ancien", date: "2027-01-15", place: "Salle" };
    assert.deepEqual(validateEvent(legacy, { strict: false }), []);
    assert.equal(validateEvent(legacy).length, 2);
    assert.deepEqual(
      validateEvent({ ...legacy, category: "" }, { strict: false }),
      ["La catégorie est obligatoire."]
    );
  });
});

describe("isValidEvent on top of validateEvent", () => {
  it("is true exactly when the non-strict validation has no errors", () => {
    assert.equal(isValidEvent(validEvent), true);
    assert.equal(isValidEvent({ ...validEvent, category: "" }), false);
    assert.equal(isValidEvent({ ...validEvent, category: "Sport" }), false);
    assert.equal(isValidEvent({ ...validEvent, id: "" }), false);
    assert.equal(isValidEvent(undefined), false);
  });
});

describe("validateEvents", () => {
  it("accepts the portal's own events", () => {
    assert.deepEqual(validateEvents(events), []);
  });

  it("returns no errors for an empty list", () => {
    assert.deepEqual(validateEvents([]), []);
  });

  it("rejects something that is not a list", () => {
    assert.deepEqual(validateEvents(null), [
      "La liste d'événements doit être un tableau.",
    ]);
  });

  it("rejects duplicate ids once per id", () => {
    const errors = validateEvents([
      validEvent,
      { ...validEvent, title: "Copie" },
      { ...validEvent, title: "Autre copie" },
    ]);
    assert.deepEqual(errors, ['L\'identifiant "evt-1" est utilisé plusieurs fois.']);
  });

  it("prefixes event errors with their position and id", () => {
    assert.deepEqual(
      validateEvents([validEvent, { ...validEvent, id: "evt-2", category: "" }]),
      ["Événement 2 (evt-2) : La catégorie est obligatoire."]
    );
    assert.deepEqual(validateEvents([{ ...validEvent, id: "" }]), [
      "Événement 1 : L'identifiant est obligatoire.",
    ]);
  });
});

describe("getDisplayableEvents", () => {
  it("returns the six portal events sorted by date", () => {
    const displayable = getDisplayableEvents(events);
    assert.equal(displayable.length, 6);
    assert.deepEqual(
      displayable.map((e) => e.date),
      [...events.map((e) => e.date)].sort()
    );
  });

  it("drops invalid events and later duplicates of an id", () => {
    const list = [
      { ...validEvent, id: "b", date: "2027-03-01" },
      { ...validEvent, id: "a", date: "2027-02-01" },
      { ...validEvent, id: "a", title: "Doublon", date: "2027-01-01" },
      { ...validEvent, id: "c", category: "" },
    ];
    assert.deepEqual(
      getDisplayableEvents(list).map((e) => e.id),
      ["a", "b"]
    );
    assert.equal(list.length, 4, "input must not be mutated");
  });

  it("handles an empty list or a non-list", () => {
    assert.deepEqual(getDisplayableEvents([]), []);
    assert.deepEqual(getDisplayableEvents(undefined), []);
  });
});

describe("getDateBadge", () => {
  it("splits a date into day and short French month", () => {
    assert.deepEqual(getDateBadge("2027-01-20"), { day: "20", month: "janv." });
    assert.deepEqual(getDateBadge("2027-05-08"), { day: "8", month: "mai" });
    assert.deepEqual(getDateBadge("2027-12-31"), { day: "31", month: "déc." });
  });

  it("returns null for invalid or empty dates", () => {
    assert.equal(getDateBadge("2027-02-30"), null);
    assert.equal(getDateBadge(""), null);
    assert.equal(getDateBadge(undefined), null);
  });
});
