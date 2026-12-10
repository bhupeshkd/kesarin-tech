/** Custom event a service CTA dispatches to preselect its service in every mounted form. */
export const PRESELECT_SERVICE_EVENT = "kesarin:preselect-service";

/**
 * Shared browser events (kept in a tiny client-safe module so the assistant
 * widget can open the project modal without importing the form/modal code
 * into its own chunk — both are lazy-loaded on interaction instead).
 */
export const OPEN_PROJECT_EVENT = "kesarin:open-project";
export const OPEN_ASSISTANT_EVENT = "kesarin:open-assistant";

/** Open the project inquiry popup (handled by the lazily mounted ProjectModal). */
export function openProjectModal(): void {
  window.dispatchEvent(new Event(OPEN_PROJECT_EVENT));
}

/** Open the assistant chat (handled by the lazily mounted AssistantWidget). */
export function openAssistant(): void {
  window.dispatchEvent(new Event(OPEN_ASSISTANT_EVENT));
}