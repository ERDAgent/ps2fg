interface Searchable {
  readonly name: string
  readonly number: string
  readonly aliases?: readonly string[]
}

/** Matches a name, another common name, or a number. Spaces and punctuation in names don't matter. */
export function matchesQuery(record: Searchable, query: string) {
  const term = query.trim().toLocaleLowerCase()
  if (!term) return true
  if (record.number === term || String(Number(record.number)) === term) return true
  const squash = (text: string) => text.toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
  const squashed = squash(term)
  // A bare number is a catalog number, so "1" shouldn't find the alias "100t Hammer".
  const names = /^\d+$/.test(term) ? [record.name] : [record.name, ...(record.aliases ?? [])]
  return squashed !== '' && names.some(name => squash(name).includes(squashed))
}
