import htmlPdf from 'html-pdf-node'

export const generatePDFFromHTML = async (html: string): Promise<Buffer> => {
  const file    = { content: html }
  const options = {
    format:          'A4',
    printBackground: true,
    margin:          { top: '15mm', bottom: '15mm', left: '12mm', right: '12mm' },
  }

  const pdfBuffer = await htmlPdf.generatePdf(file, options)
  return pdfBuffer
}