// Para enviar mails tendremos que validar el dominio de nuestro proyecto.
// Mientras tanto, podremos utilizar el email de la cuenta demo: "onboarding@resend.dev" para probar la correcta implementación.
// Este email, sólo permite el envío de correos a la dirección con la que nos registramos en Resend.

// EJEMPLO CON RESEND:

import { Resend } from "resend";

export const sendEmailService = async (
  to: string,
  subject: string,
  html: string,
) => {
  const resend = new Resend(process.env.RESEND_API_KEY);
  console.log(process.env.RESEND_API_KEY);

  try {
    const response = await resend.emails.send({
      from: "onboarding@resend.dev",
      to,
      subject,
      html,
    });

    console.log("Email enviado correctamente");
    console.log(response);

    return response;
  } catch (error) {
    console.error("Error enviando email:", error);
    throw error;
  }
};
