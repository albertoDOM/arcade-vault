"use server";

import { Resend } from "resend";

const DEST_EMAIL = "alberto.pm9@gmail.com";

interface ContactPayload {
  name: string;
  email: string;
  msg: string;
}

interface ContactResult {
  ok: boolean;
  error?: string;
}

export async function sendContactEmail(
  payload: ContactPayload
): Promise<ContactResult> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    return { ok: false, error: "Configuración de correo no disponible" };
  }

  const resend = new Resend(apiKey);

  try {
    await resend.emails.send({
      from: "onboarding@resend.dev",
      to: DEST_EMAIL,
      replyTo: payload.email,
      subject: `[Arcade Vault] Mensaje de ${payload.name}`,
      text: `Nombre: ${payload.name}\nCorreo: ${payload.email}\n\n${payload.msg}`,
    });

    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido";
    return { ok: false, error: message };
  }
}
