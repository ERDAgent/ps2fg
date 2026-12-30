export function itemTileId(id: string) {
  return `item-tile-${id}`
}

/** Runs an action for an ordinary click on a link, and leaves new-tab clicks to the browser. */
export function onPlainClick(event: MouseEvent, action: () => void) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  action()
}
