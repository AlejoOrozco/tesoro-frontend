/** Runs when this tab is shown again, or the page is restored from the back-forward cache. */
export function subscribeDocumentReturn(run: () => void): () => void {
  const onVisible = (): void => {
    if (document.visibilityState === "visible") run();
  };
  const onPageShow = (event: PageTransitionEvent): void => {
    if (event.persisted) run();
  };
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("pageshow", onPageShow);
  return () => {
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("pageshow", onPageShow);
  };
}
