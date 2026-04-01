export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { firstName, lastName, email, phone, interest, message } = req.body;

  // Basic validation
  if (!firstName || !email || !message) {
    return res.status(400).json({ error: 'Missing required fields: firstName, email, message' });
  }

  const RESEND_API_KEY = process.env.RESEND_API_KEY;
  const TO_EMAIL = process.env.TO_EMAIL || 'hello@oakstone-realty.com'; // where leads land

  if (!RESEND_API_KEY) {
    console.error('RESEND_API_KEY is not set');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Oakstone Realty <onboarding@resend.dev>', // change to your verified domain later
        to: [TO_EMAIL],
        reply_to: email,
        subject: `New Inquiry: ${interest || 'General'} — ${firstName} ${lastName || ''}`,
        html: `
          <div style="font-family: 'DM Sans', Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1A1612;">
            <div style="background: #2C2416; padding: 24px 32px; margin-bottom: 0;">
              <h1 style="font-family: Georgia, serif; color: #FAF7F2; font-size: 22px; font-weight: 400; margin: 0;">
                Oak<span style="color: #C4973A;">stone</span> Realty — New Lead
              </h1>
            </div>
            <div style="border: 1px solid #E8E2D9; border-top: none; padding: 32px;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid #E8E2D9; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: #7A7268; width: 140px;">Name</td>
                  <td style="padding: 10px 0; border-bottom: 1px solid #E8E2D9; font-size: 15px; color: #1A1612;">${firstName} ${lastName || ''}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid #E8E2D9; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: #7A7268;">Email</td>
                  <td style="padding: 10px 0; border-bottom: 1px solid #E8E2D9; font-size: 15px;"><a href="mailto:${email}" style="color: #8B6914;">${email}</a></td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid #E8E2D9; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: #7A7268;">Phone</td>
                  <td style="padding: 10px 0; border-bottom: 1px solid #E8E2D9; font-size: 15px; color: #1A1612;">${phone || '—'}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid #E8E2D9; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: #7A7268;">Interested In</td>
                  <td style="padding: 10px 0; border-bottom: 1px solid #E8E2D9; font-size: 15px; color: #1A1612;">${interest || '—'}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: #7A7268; vertical-align: top; padding-top: 16px;">Message</td>
                  <td style="padding: 10px 0; font-size: 15px; color: #1A1612; line-height: 1.7; padding-top: 16px;">${message.replace(/\n/g, '<br>')}</td>
                </tr>
              </table>
              <div style="margin-top: 28px; padding-top: 20px; border-top: 1px solid #E8E2D9; font-size: 12px; color: #7A7268;">
                Sent from the Oakstone Realty website contact form.
              </div>
            </div>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Resend API error:', errorData);
      return res.status(500).json({ error: 'Failed to send email' });
    }

    return res.status(200).json({ success: true, message: 'Message sent successfully' });

  } catch (error) {
    console.error('Contact form error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
