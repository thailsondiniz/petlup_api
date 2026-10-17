const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Envia o e-mail de redefinição de senha com link seguro via Resend.
 * @param {string} toEmail - E-mail de destino.
 * @param {string} userName - Nome do usuário.
 * @param {string} resetUrl - URL completa de redefinição.
 */
const sendPasswordResetEmail = async (toEmail, userName, resetUrl) => {
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || 'Petlup <no-reply@petlup.com.br>',
    to: [toEmail],
    subject: 'Redefinição de senha - Petlup',
    html: `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>Redefinição de Senha</title>
      </head>
      <body style="margin:0;padding:0;background-color:#f6f8fb;font-family:'Segoe UI',Roboto,Arial,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#f6f8fb;padding:40px 0;">
          <tr>
            <td align="center">
              <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
                <!-- Header -->
                <tr>
                  <td style="background:linear-gradient(135deg,#e76f51,#f4a261);padding:32px 40px;text-align:center;">
                    <h1 style="margin:0;color:#fff;font-size:26px;font-weight:700;letter-spacing:-0.5px;">🐾 Petlup</h1>
                    <p style="margin:6px 0 0;color:rgba(255,255,255,0.85);font-size:13px;">Plataforma de adoção responsável</p>
                  </td>
                </tr>
                <!-- Body -->
                <tr>
                  <td style="padding:40px;">
                    <h2 style="margin:0 0 8px;font-size:22px;color:#1e293b;font-weight:700;">Redefinição de Senha</h2>
                    <p style="margin:0 0 24px;color:#64748b;font-size:14px;line-height:1.6;">
                      Olá, <strong style="color:#1e293b;">${userName}</strong>! Recebemos uma solicitação para redefinir a senha da sua conta Petlup.
                    </p>
                    <p style="margin:0 0 24px;color:#64748b;font-size:14px;line-height:1.6;">
                      Clique no botão abaixo para criar uma nova senha. Este link é válido por <strong>1 hora</strong>.
                    </p>
                    <!-- CTA Button -->
                    <div style="text-align:center;margin:32px 0;">
                      <a href="${resetUrl}" style="display:inline-block;background:linear-gradient(135deg,#e76f51,#f4a261);color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:12px;font-size:15px;font-weight:700;letter-spacing:0.3px;box-shadow:0 4px 14px rgba(231,111,81,0.4);">
                        Redefinir minha senha
                      </a>
                    </div>
                    <!-- Security note -->
                    <div style="background:#fef3ee;border:1px solid #fde0d4;border-radius:12px;padding:16px 20px;margin:24px 0;">
                      <p style="margin:0;color:#c05130;font-size:13px;line-height:1.5;">
                        ⚠️ <strong>Atenção de segurança:</strong> Se você não solicitou a redefinição de senha, ignore este e-mail. Sua senha permanecerá a mesma e nenhuma alteração será feita.
                      </p>
                    </div>
                    <p style="margin:0;color:#94a3b8;font-size:12px;line-height:1.6;">
                      Se o botão não funcionar, copie e cole o link abaixo no seu navegador:<br/>
                      <a href="${resetUrl}" style="color:#e76f51;word-break:break-all;">${resetUrl}</a>
                    </p>
                  </td>
                </tr>
                <!-- Footer -->
                <tr>
                  <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:24px 40px;text-align:center;">
                    <p style="margin:0;color:#94a3b8;font-size:12px;">
                      © ${new Date().getFullYear()} Petlup — Todos os direitos reservados.<br/>
                      Este e-mail foi enviado automaticamente, por favor não responda.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  });

  if (error) {
    throw new Error(`Erro ao enviar e-mail via Resend: ${error.message}`);
  }
};

module.exports = { sendPasswordResetEmail };
