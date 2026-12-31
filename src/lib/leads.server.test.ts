import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { saveEnquiry } from "./leads.server";

function client(error: { message: string } | null) {
  const insert = vi.fn().mockResolvedValue({ error });
  const from = vi.fn().mockReturnValue({ insert });
  return { supabase: { from } as unknown as SupabaseClient<Database>, insert };
}

describe("enquiry contact privacy", () => {
  it("saves public enquiries without requiring permission to read inbox rows", async () => {
    const { supabase, insert } = client(null);
    await expect(saveEnquiry(supabase, { source: "contact_form", name: "Buyer" })).resolves.toEqual({ ok: true });
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ source: "contact_form", name: "Buyer" }));
  });

  it("returns the WhatsApp destination only after saving a WhatsApp enquiry", async () => {
    const { supabase } = client(null);
    const result = await saveEnquiry(supabase, { source: "whatsapp", message: "A home & garden" });
    expect(result.whatsappUrl).toBe("https://api.whatsapp.com/send?phone=918807739441&text=A%20home%20%26%20garden");
  });

  it("does not disclose contact details when saving fails", async () => {
    const { supabase } = client({ message: "permission denied" });
    await expect(saveEnquiry(supabase, { source: "whatsapp" })).rejects.toThrow("We couldn't save your enquiry.");
  });
});