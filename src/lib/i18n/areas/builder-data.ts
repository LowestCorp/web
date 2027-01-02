import { TEMPLATES, TEMPLATE_CATEGORIES } from "@/lib/builder/templates"
import { FEATURES, FEATURE_CATEGORIES, VARIABLES } from "@/lib/builder/variables"

const same = (list: readonly string[], prefix: string) => Object.fromEntries(list.map(x => [prefix + x, x]))

const en: Record<string, string> = {
  ...Object.fromEntries(VARIABLES.map(v => [`var.${v.key}`, v.description])),
  ...same(["Member", "Server", "Date", "Level"], "varGroup."),
  ...Object.fromEntries(FEATURES.flatMap(f => [[`feature.${f.id}`, f.label], [`feature.${f.id}.d`, f.description]])),
  ...same(FEATURE_CATEGORIES, "featureCat."),
  ...Object.fromEntries(TEMPLATES.flatMap(t => [[`tpl.${t.id}`, t.name], [`tpl.${t.id}.d`, t.description]])),
  ...same(["All", ...TEMPLATE_CATEGORIES], "tplCat."),
  "problem.buttonLabel": "Give the button a label or an emoji",
  "problem.buttonLink": "Give the button a link",
  "problem.empty": "Is empty",
  "problem.imageLink": "Give the image's link",
  "problem.galleryLink": "Give at least one link",
  "problem.addButton": "Add a button",
  "problem.addOption": "Add an option",
  "problem.imageNeedsLink": "The image needs a link",
  "problem.thumbNeedsLink": "The thumbnail needs a link",
}

export const builderDataMessages = { en }

export function problemText(text: string, t: (key: string) => string) {
  const key = Object.keys(en).find(k => k.startsWith("problem.") && en[k] === text)
  return key ? t(key) : text
}
