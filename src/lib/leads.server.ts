import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { LeadInput } from "./leads.functions";

export type LeadSubmissionResult = { ok: true; whatsappUrl?: string };

export async function saveEnquiry(
  supabase: SupabaseClient<Database>,
  data: LeadInput,
): Promise<LeadSubmissionResult> {
  // Public visitors may insert, but must not read back private inbox rows.
  const { error } = await supabase.from("leads").insert({
    source: data.source,
    name: data.name ?? null,
    contact: data.contact ?? null,
    intent: data.intent ?? null,
    message: data.message ?? null,
    property_slug: data.property_slug ?? null,
    property_title: data.property_title ?? null,
    page_path: data.page_path ?? null,
  });
  if (error) throw new Error("We couldn't save your enquiry. Please try again.");

  // The contact number never enters public HTML or client bundles. Disclose
  // the destination only after the WhatsApp enquiry has been saved.
  if (data.source === "whatsapp") {
    return {
      ok: true,
      whatsappUrl: `https://api.whatsapp.com/send?phone=918807739441&text=${encodeURIComponent(data.message ?? "")}`,
    };
  }
  return { ok: true };
}