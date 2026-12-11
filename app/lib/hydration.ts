/**
 * Whether React has finished hydrating the prerendered page.
 * Effects run children first, so a component's effect that runs during hydration still reads false.
 */
export let hydrated = false;

export function markHydrated() {
  hydrated = true;
}
