import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

export const sendEmailWithPDF = async ({
  to,
  subject,
  html,
  pdfBuffer,
  pdfFileName,
}: {
  to:          string
  subject:     string
  html:        string
  pdfBuffer:   Buffer
  pdfFileName: string
}) => {
  await transporter.sendMail({
    from:        `"${process.env.EMAIL_FROM_NAME || 'Real Distribuidor'}" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
    attachments: [
      {
        filename:    pdfFileName,
        content:     pdfBuffer,
        contentType: 'application/pdf',
      },
    ],
  })
}