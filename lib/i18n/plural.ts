/**
 * Tiny plural helper on top of Intl.PluralRules.
 * `#` in the chosen form is replaced by the number.
 *
 *   const p = plural("ru");
 *   p(5, { one: "# файл", few: "# файла", many: "# файлов", other: "# файла" }); // "5 файлов"
 */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

export function plural(locale: string) {
  const rules = new Intl.PluralRules(locale);
  return (n: number, forms: PluralForms): string =>
    (forms[rules.select(n)] ?? forms.other).replace("#", String(n));
}
