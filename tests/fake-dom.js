// Minimal DOM stand-in so DOM-building functions can be tested with
// node:test and no dependencies. Setting innerHTML throws on purpose:
// the portal must build everything with textContent.

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.className = "";
    this.children = [];
    this.attributes = {};
    this.dataset = {};
    this.listeners = {};
    this.ownText = "";
  }

  get textContent() {
    return this.children.length > 0
      ? this.children
          .map((child) => (typeof child === "string" ? child : child.textContent))
          .join("")
      : this.ownText;
  }

  set textContent(value) {
    this.children = [];
    this.ownText = String(value);
  }

  set innerHTML(_value) {
    throw new Error("innerHTML must not be used");
  }

  get innerHTML() {
    throw new Error("innerHTML must not be used");
  }

  append(...nodes) {
    this.children.push(...nodes);
  }

  appendChild(node) {
    this.children.push(node);
    return node;
  }

  replaceChildren(...nodes) {
    this.ownText = "";
    this.children = [...nodes];
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  getAttribute(name) {
    return name in this.attributes ? this.attributes[name] : null;
  }

  addEventListener(type, listener) {
    (this.listeners[type] ??= []).push(listener);
  }

  click() {
    for (const listener of this.listeners.click ?? []) {
      listener({ type: "click", currentTarget: this });
    }
  }
}

export function createFakeDocument() {
  return {
    createElement: (tagName) => new FakeElement(tagName),
  };
}

// Depth-first search for every descendant matching the predicate.
export function findAll(root, predicate) {
  const found = [];
  for (const child of root.children) {
    if (typeof child === "string") continue;
    if (predicate(child)) found.push(child);
    found.push(...findAll(child, predicate));
  }
  return found;
}

export function findByClass(root, className) {
  return findAll(root, (el) => el.className.split(" ").includes(className));
}
