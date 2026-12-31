import { submitLeadFn } from "@/lib/leads.functions";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.13 1.588 5.931L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

type WhatsAppButtonProps = {
  variant?: "floating" | "inline";
  message?: string;
  label?: string;
  className?: string;
  propertyTitle?: string;
  propertySlug?: string;
};

export function WhatsAppButton({
  variant = "inline",
  message = "Hi Success Real Estate, I'm interested in house details. Please share more information.",
  label,
  className,
  propertyTitle,
  propertySlug,
}: WhatsAppButtonProps) {
  const text = label || (variant === "floating" ? "Chat on WhatsApp" : "WhatsApp us");
  const [sending, setSending] = useState(false);
  const submit = useServerFn(submitLeadFn);

  // Record the lead so a WhatsApp tap is never lost, then open WhatsApp.
  const handleClick = async () => {
    if (sending) return;
    setSending(true);
    // Reserve a window during the click, before awaiting the saved enquiry.
    const opened = window.open("about:blank", "_blank");
    if (opened) opened.opener = null;
    try {
      const result = await submit({
        data: {
          source: "whatsapp",
          message,
          ...(propertyTitle ? { property_title: propertyTitle } : {}),
          ...(propertySlug ? { property_slug: propertySlug } : {}),
          ...(typeof window !== "undefined" ? { page_path: window.location.pathname } : {}),
        },
      });
      if (!result.whatsappUrl) throw new Error("WhatsApp is unavailable.");
      if (opened) opened.location.href = result.whatsappUrl;
      else window.location.href = result.whatsappUrl;
    } catch {
      opened?.close();
      toast.error("We couldn't save your enquiry. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (variant === "floating") {
    return (
      <button
        type="button"
        disabled={sending}
        onClick={handleClick}
        aria-label="Chat with Success Real Estate on WhatsApp"
        className={cn(
          "fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full border border-gold bg-gold px-4 py-3 text-sm font-semibold text-black shadow-lg transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-background",
          className
        )}
      >
        <WhatsAppIcon className="h-5 w-5" />
        <span className="hidden sm:inline">{text}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={sending}
      onClick={handleClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-lg border border-gold/60 px-4 py-2.5 text-sm font-medium text-gold transition-colors hover:bg-accent",
        className
      )}
    >
      <WhatsAppIcon className="h-4 w-4" />
      {text}
    </button>
  );
}
