import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  events,
  formatDateFr,
  isValidEvent,
  sortEventsByDate,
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
