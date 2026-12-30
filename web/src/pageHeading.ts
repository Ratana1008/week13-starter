import { ref, watch } from "vue";

// Set by the router after a navigation inside the app
export const focusRequested = ref(false);

// Gives a page its tab title, and moves the focus to its <h1> after navigation.
// Use as: const heading = usePageHeading(() => "...") and <h1 ref="heading" tabindex="-1">
export function usePageHeading(title: () => string | undefined) {
  const heading = ref<HTMLElement | null>(null);
  watch(
    [heading, title, focusRequested],
    () => {
      const text = title();
      if (!text) return; // still loading
      document.title = `${text} · Campus Events`;
      if (heading.value && focusRequested.value) {
        focusRequested.value = false;
        heading.value.focus();
      }
    },
    { immediate: true, flush: "post" },
  );
  return heading;
}
