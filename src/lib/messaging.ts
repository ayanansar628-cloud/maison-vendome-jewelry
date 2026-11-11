export type MessagingChannel = "email" | "whatsapp";

export interface MessagingProviderStatus {
  email: {
    configured: boolean;
    provider: "resend" | "webhook" | "unconfigured";
    sender?: string;
    note: string;
  };
  whatsapp: {
    configured: boolean;
    provider: "meta_cloud" | "webhook" | "unconfigured";
    note: string;
  };
}

export interface RecipientDispatchOutcome {
  customerId: string;
  name: string;
  target: string;
  status: "sent" | "skipped_opt_out" | "skipped_duplicate" | "skipped_missing_contact" | "failed" | "provider_not_configured";
  providerMessageId?: string;
  error?: string;
}

export function getMessagingProviderStatus(): MessagingProviderStatus {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const emailWebhook = process.env.EMAIL_WEBHOOK_URL?.trim();
  const fromEmail = process.env.EMAIL_FROM?.trim() || "concierge@maisonvendome.com";

  const whatsappToken = process.env.WHATSAPP_TOKEN?.trim();
  const whatsappPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const whatsappWebhook = process.env.WHATSAPP_WEBHOOK_URL?.trim();

  return {
    email: resendKey
      ? {
          configured: true,
          provider: "resend",
          sender: fromEmail,
          note: "Resend API configured for live transactional and campaign dispatch.",
        }
      : emailWebhook
      ? {
          configured: true,
          provider: "webhook",
          sender: fromEmail,
          note: "Custom Email Webhook configured for outbound dispatch.",
        }
      : {
          configured: false,
          provider: "unconfigured",
          sender: fromEmail,
          note: "Set RESEND_API_KEY (and optional EMAIL_FROM) or EMAIL_WEBHOOK_URL in environment variables to enable live email delivery.",
        },
    whatsapp:
      whatsappToken && whatsappPhoneId
        ? {
            configured: true,
            provider: "meta_cloud",
            note: "Meta WhatsApp Cloud API configured for live template/text dispatch.",
          }
        : whatsappWebhook
        ? {
            configured: true,
            provider: "webhook",
            note: "Custom WhatsApp Webhook configured for outbound dispatch.",
          }
        : {
            configured: false,
            provider: "unconfigured",
            note: "Set WHATSAPP_TOKEN & WHATSAPP_PHONE_NUMBER_ID (or WHATSAPP_WEBHOOK_URL) to enable live WhatsApp delivery.",
          },
  };
}

function normalizePhoneForWhatsApp(mobile: string): string {
  const digits = mobile.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br/>");
}

async function sendRealEmail(to: string, subject: string, body: string): Promise<{ ok: boolean; id?: string; error?: string; unconfigured?: boolean }> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const webhookUrl = process.env.EMAIL_WEBHOOK_URL?.trim();
  const fromEmail = process.env.EMAIL_FROM?.trim() || "Maison Vendôme <concierge@maisonvendome.com>";

  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [to],
          subject,
          html: `<div style="font-family:Georgia,serif;color:#111;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e5e5e5;"><p style="letter-spacing:0.2em;text-transform:uppercase;font-size:11px;color:#666;">MAISON VENDÔME PARIS</p><h2 style="font-weight:400;">${escapeHtml(subject)}</h2><p style="line-height:1.7;color:#222;">${escapeHtml(body)}</p><hr style="border:none;border-top:1px solid #eee;margin:24px 0;"/><p style="font-size:11px;color:#777;">You received this message because you opted into Maison Vendôme client privileges.</p></div>`,
          text: body,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
      if (!res.ok) {
        return { ok: false, error: json.message || `Resend HTTP ${res.status}` };
      }
      return { ok: true, id: json.id || `resend_${Date.now()}` };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Email network failure" };
    }
  }

  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel: "email", from: fromEmail, to, subject, body }),
      });
      if (!res.ok) {
        return { ok: false, error: `Email webhook HTTP ${res.status}` };
      }
      const json = (await res.json().catch(() => ({}))) as { id?: string };
      return { ok: true, id: json.id || `webhook_${Date.now()}` };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Email webhook failed" };
    }
  }

  return { ok: false, unconfigured: true, error: "Email delivery provider is not configured." };
}

async function sendRealWhatsApp(mobile: string, body: string): Promise<{ ok: boolean; id?: string; error?: string; unconfigured?: boolean }> {
  const token = process.env.WHATSAPP_TOKEN?.trim();
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL?.trim();
  const normalizedPhone = normalizePhoneForWhatsApp(mobile);

  if (token && phoneId) {
    try {
      const res = await fetch(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: normalizedPhone,
          type: "text",
          text: { body },
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        messages?: Array<{ id?: string }>;
        error?: { message?: string };
      };
      if (!res.ok) {
        return { ok: false, error: json.error?.message || `WhatsApp HTTP ${res.status}` };
      }
      return { ok: true, id: json.messages?.[0]?.id || `wa_${Date.now()}` };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "WhatsApp network failure" };
    }
  }

  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel: "whatsapp", to: normalizedPhone, body }),
      });
      if (!res.ok) {
        return { ok: false, error: `WhatsApp webhook HTTP ${res.status}` };
      }
      const json = (await res.json().catch(() => ({}))) as { id?: string };
      return { ok: true, id: json.id || `wa_webhook_${Date.now()}` };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "WhatsApp webhook failed" };
    }
  }

  return { ok: false, unconfigured: true, error: "WhatsApp Cloud API / webhook is not configured." };
}

export async function dispatchPromotionalMessage(params: {
  channel: MessagingChannel;
  customerId: string;
  name: string;
  email: string;
  mobile: string;
  marketingOptIn: boolean;
  subject: string;
  body: string;
  alreadySentDuplicate: boolean;
}): Promise<RecipientDispatchOutcome> {
  if (!params.marketingOptIn) {
    return {
      customerId: params.customerId,
      name: params.name,
      target: params.channel === "email" ? params.email : params.mobile,
      status: "skipped_opt_out",
      error: "Customer has opted out of promotional communication.",
    };
  }

  if (params.alreadySentDuplicate) {
    return {
      customerId: params.customerId,
      name: params.name,
      target: params.channel === "email" ? params.email : params.mobile,
      status: "skipped_duplicate",
      error: "Duplicate send prevented: identical message already logged for this recipient.",
    };
  }

  const personalizedBody = params.body
    .replace(/\{\{\s*name\s*\}\}/gi, params.name)
    .replace(/\{\{\s*first_name\s*\}\}/gi, params.name.split(" ")[0] || params.name);
  const personalizedSubject = params.subject
    .replace(/\{\{\s*name\s*\}\}/gi, params.name)
    .replace(/\{\{\s*first_name\s*\}\}/gi, params.name.split(" ")[0] || params.name);

  if (params.channel === "email") {
    if (!params.email || !params.email.includes("@")) {
      return {
        customerId: params.customerId,
        name: params.name,
        target: "",
        status: "skipped_missing_contact",
        error: "Missing valid email address.",
      };
    }

    const result = await sendRealEmail(params.email, personalizedSubject, personalizedBody);
    if (result.ok) {
      return {
        customerId: params.customerId,
        name: params.name,
        target: params.email,
        status: "sent",
        providerMessageId: result.id,
      };
    }
    if (result.unconfigured) {
      return {
        customerId: params.customerId,
        name: params.name,
        target: params.email,
        status: "provider_not_configured",
        error: result.error,
      };
    }
    return {
      customerId: params.customerId,
      name: params.name,
      target: params.email,
      status: "failed",
      error: result.error,
    };
  }

  const cleanMobile = params.mobile?.replace(/\D/g, "") || "";
  if (cleanMobile.length < 10) {
    return {
      customerId: params.customerId,
      name: params.name,
      target: params.mobile || "",
      status: "skipped_missing_contact",
      error: "Missing valid 10-digit WhatsApp/mobile number.",
    };
  }

  const result = await sendRealWhatsApp(params.mobile, `${personalizedSubject}\n\n${personalizedBody}`);
  if (result.ok) {
    return {
      customerId: params.customerId,
      name: params.name,
      target: params.mobile,
      status: "sent",
      providerMessageId: result.id,
    };
  }
  if (result.unconfigured) {
    return {
      customerId: params.customerId,
      name: params.name,
      target: params.mobile,
      status: "provider_not_configured",
      error: result.error,
    };
  }
  return {
    customerId: params.customerId,
    name: params.name,
    target: params.mobile,
    status: "failed",
    error: result.error,
  };
}

