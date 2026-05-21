import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendMagicLink(email: string, token: string) {
  const link = `${process.env.BACKEND_URL}/auth/verify?token=${token}`

  await resend.emails.send({
    from: process.env.FROM_EMAIL!,
    to: email,
    subject: 'Tu link para ingresar al Prode 2026 🏆',
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px">
        <h2 style="color:#1F1D29;margin-bottom:8px">Prode Mundial 2026</h2>
        <p style="color:#444;margin-bottom:24px">Hacé clic para ingresar. El link expira en 15 minutos.</p>
        <a href="${link}"
           style="display:inline-block;background:#1B9AAA;color:white;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px">
          Ingresar al Prode
        </a>
        <p style="color:#999;font-size:12px;margin-top:24px">
          Si no solicitaste este link, ignorá este email.
        </p>
      </div>
    `,
  })
}
