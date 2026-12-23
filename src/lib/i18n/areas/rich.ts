import { createElement, Fragment } from "react"

/** Puts React nodes (links, code) into the {name} slots of a translated string. */
export function rich(text: string, nodes: Record<string, React.ReactNode>) {
  return text.split(/\{(\w+)\}/).map((part, i) => createElement(Fragment, { key: i }, i % 2 ? nodes[part] : part))
}
