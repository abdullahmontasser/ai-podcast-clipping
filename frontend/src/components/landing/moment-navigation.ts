import { type MouseEvent } from "react";

let active: ViewTransition | undefined;

/** A native anchor remains the fallback; only the selected title is shared. */
export function navigateToMoment(
  event: MouseEvent<HTMLAnchorElement>,
  id: string,
) {
  const repeatHash = () => {
    if (window.location.hash === `#${id}`)
      window.dispatchEvent(new HashChangeEvent("hashchange"));
  };
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  if (
    !document.startViewTransition ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    repeatHash();
    return;
  }
  const source = event.currentTarget.querySelector<HTMLElement>(
    ".clip-poster-bottom strong",
  );
  const destination = document.querySelector<HTMLElement>(
    ".story-scene-meta > span:first-child",
  );
  if (!source || !destination || active) {
    repeatHash();
    return;
  }
  event.preventDefault();
  source.style.viewTransitionName = "moment-title";
  document.documentElement.dataset.momentTransition = "true";
  const transition = document.startViewTransition(async () => {
    source.style.viewTransitionName = "";
    destination.style.viewTransitionName = "moment-title";
    if (window.location.hash !== `#${id}`)
      window.history.pushState(window.history.state, "", `#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
  });
  active = transition;
  void transition.ready.catch(() => undefined);
  void transition.finished
    .catch(() => undefined)
    .finally(() => {
      source.style.viewTransitionName = "";
      destination.style.viewTransitionName = "";
      delete document.documentElement.dataset.momentTransition;
      active = undefined;
    });
}
