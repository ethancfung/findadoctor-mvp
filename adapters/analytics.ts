type AnalyticsEvent =
  | "search_performed"
  | "clinic_viewed"
  | "call_button_clicked"
  | "update_submitted";

export function track(event: AnalyticsEvent, props: Record<string, unknown>) {
  if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) {
    console.info("[analytics:stub]", event, props);
    return;
  }

  console.info("[analytics:queued]", event, props);
}
