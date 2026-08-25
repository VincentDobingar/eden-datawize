type Lang = 'fr' | 'en'

interface EmailContent {
  subject: string
  html: string
  text: string
}

function wrap(bodyHtml: string): string {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#0b1f3a;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;">
            <tr><td style="background:#0b1f3a;padding:20px 32px;"><span style="color:#ffffff;font-weight:bold;font-size:18px;">Eden Datawize</span></td></tr>
            <tr><td style="padding:32px;font-size:14px;line-height:1.6;">${bodyHtml}</td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

export function passwordResetEmail(lang: Lang, resetUrl: string): EmailContent {
  if (lang === 'en') {
    return {
      subject: 'Reset your Eden Datawize password',
      html: wrap(`
        <p>You requested a password reset.</p>
        <p><a href="${resetUrl}" style="color:#0b1f3a;font-weight:bold;">Click here to choose a new password</a></p>
        <p style="color:#5a6b82;font-size:12px;">This link expires in 1 hour. If you didn't request this, you can safely ignore this email.</p>
      `),
      text: `You requested a password reset. Open this link to choose a new password (valid 1 hour): ${resetUrl}\n\nIf you didn't request this, ignore this email.`,
    }
  }
  return {
    subject: 'Réinitialisation de votre mot de passe Eden Datawize',
    html: wrap(`
      <p>Vous avez demandé une réinitialisation de mot de passe.</p>
      <p><a href="${resetUrl}" style="color:#0b1f3a;font-weight:bold;">Cliquez ici pour choisir un nouveau mot de passe</a></p>
      <p style="color:#5a6b82;font-size:12px;">Ce lien expire dans 1 heure. Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.</p>
    `),
    text: `Vous avez demandé une réinitialisation de mot de passe. Ouvrez ce lien pour choisir un nouveau mot de passe (valable 1 heure) : ${resetUrl}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.`,
  }
}

export function emailVerificationEmail(lang: Lang, verifyUrl: string): EmailContent {
  if (lang === 'en') {
    return {
      subject: 'Confirm your Eden Datawize email address',
      html: wrap(`
        <p>Thanks for creating an Eden Datawize account.</p>
        <p><a href="${verifyUrl}" style="color:#0b1f3a;font-weight:bold;">Click here to confirm your email address</a></p>
        <p style="color:#5a6b82;font-size:12px;">This link expires in 24 hours. If you didn't create this account, you can safely ignore this email.</p>
      `),
      text: `Thanks for creating an Eden Datawize account. Confirm your email address (valid 24 hours): ${verifyUrl}\n\nIf you didn't create this account, ignore this email.`,
    }
  }
  return {
    subject: 'Confirmez votre adresse e-mail Eden Datawize',
    html: wrap(`
      <p>Merci d'avoir créé un compte Eden Datawize.</p>
      <p><a href="${verifyUrl}" style="color:#0b1f3a;font-weight:bold;">Cliquez ici pour confirmer votre adresse e-mail</a></p>
      <p style="color:#5a6b82;font-size:12px;">Ce lien expire dans 24 heures. Si vous n'êtes pas à l'origine de la création de ce compte, ignorez cet e-mail.</p>
    `),
    text: `Merci d'avoir créé un compte Eden Datawize. Confirmez votre adresse e-mail (valable 24 heures) : ${verifyUrl}\n\nSi vous n'êtes pas à l'origine de la création de ce compte, ignorez cet e-mail.`,
  }
}

interface EnrollmentEmailData {
  firstName: string
  reference: string
  courseTitle: string
}

export function enrollmentConfirmationEmail(lang: Lang, data: EnrollmentEmailData): EmailContent {
  if (lang === 'en') {
    return {
      subject: `Enrollment received — ${data.reference}`,
      html: wrap(`
        <p>Hi ${data.firstName},</p>
        <p>We've received your enrollment for <strong>${data.courseTitle}</strong>.</p>
        <p>Your reference number: <strong>${data.reference}</strong></p>
        <p>Our team will confirm your seat and next steps shortly.</p>
      `),
      text: `Hi ${data.firstName},\n\nWe've received your enrollment for ${data.courseTitle}.\nReference: ${data.reference}\n\nOur team will confirm your seat and next steps shortly.`,
    }
  }
  return {
    subject: `Inscription reçue — ${data.reference}`,
    html: wrap(`
      <p>Bonjour ${data.firstName},</p>
      <p>Nous avons bien reçu votre inscription à la formation <strong>${data.courseTitle}</strong>.</p>
      <p>Votre numéro de référence : <strong>${data.reference}</strong></p>
      <p>Notre équipe vous confirmera votre place et les prochaines étapes très prochainement.</p>
    `),
    text: `Bonjour ${data.firstName},\n\nNous avons bien reçu votre inscription à la formation ${data.courseTitle}.\nRéférence : ${data.reference}\n\nNotre équipe vous confirmera votre place et les prochaines étapes très prochainement.`,
  }
}

export function contactAcknowledgementEmail(name: string, subject: string): EmailContent {
  return {
    subject: `Nous avons bien reçu votre message — ${subject}`,
    html: wrap(`
      <p>Bonjour ${name},</p>
      <p>Merci de nous avoir contactés au sujet de « ${subject} ». Notre équipe vous répondra dans les meilleurs délais.</p>
    `),
    text: `Bonjour ${name},\n\nMerci de nous avoir contactés au sujet de « ${subject} ». Notre équipe vous répondra dans les meilleurs délais.`,
  }
}

export function corporateQuoteAcknowledgementEmail(contactName: string, organizationName: string): EmailContent {
  return {
    subject: 'Votre demande de devis a bien été reçue',
    html: wrap(`
      <p>Bonjour ${contactName},</p>
      <p>Nous avons bien reçu la demande de devis pour <strong>${organizationName}</strong>. Notre équipe reviendra vers vous très prochainement pour construire une proposition adaptée à vos besoins.</p>
    `),
    text: `Bonjour ${contactName},\n\nNous avons bien reçu la demande de devis pour ${organizationName}. Notre équipe reviendra vers vous très prochainement.`,
  }
}
