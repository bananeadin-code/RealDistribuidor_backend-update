import type { IPurchaseOrder } from '../models/purchaseOrder'

const fmtDate = (d?: Date | string) =>
  d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'

const LOGO_URL = process.env.LOGO_URL

type PopulatedPO = IPurchaseOrder & {
  supplier: { name: string; email?: string; phone?: string; address?: string }
}

export const buildPOHtml = (po: PopulatedPO): string => {
  const shortId = String(po._id).slice(-6).toUpperCase()

  const rows = po.items.map(item => `
    <tr>
      <td style="padding:10px 12px;border-bottom:1px solid #f0f0f0;font-size:13px;font-weight:600;">
        ${item.productName}
      </td>
      <td style="padding:10px 12px;border-bottom:1px solid #f0f0f0;font-size:13px;text-align:right;">
        ${item.quantity}
      </td>
    </tr>
  `).join('')

  const weightRow = (po.totalWeight ?? 0) > 0 ? `
    <tr>
      <td style="padding:8px 12px;font-size:12px;color:#888;text-align:right;">
        Est. Total Weight
      </td>
      <td style="padding:8px 12px;font-size:12px;color:#555;text-align:right;font-weight:600;">
        ${po.totalWeight} units
      </td>
    </tr>
  ` : ''

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Purchase Order #${shortId}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; padding: 32px; color: #1a1a1a; max-width: 760px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; padding-bottom: 20px; border-bottom: 2px solid #1a3a5c; }
    .brand-area { display: flex; align-items: center; gap: 14px; }
    .brand-area img { width: 60px; height: 60px; object-fit: contain; border-radius: 8px; }
    .brand-text .brand { font-size: 24px; font-weight: 900; letter-spacing: -0.5px; color: #1a3a5c; }
    .brand-text .brand span { color: #185fa5; }
    .brand-text .address { font-size: 11px; color: #888; margin-top: 6px; line-height: 1.6; }
    .address { font-size: 11px; color: #888; margin-top: 6px; line-height: 1.6; }
    .po-meta { text-align: right; }
    .po-meta .label { font-size: 10px; color: #999; text-transform: uppercase; letter-spacing: 1px; }
    .po-meta .value { font-weight: 900; font-size: 20px; color: #1a3a5c; margin-top: 2px; }
    .po-meta .date  { font-size: 12px; color: #555; margin-top: 8px; font-weight: 600; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; background: #f8f9fb; border-radius: 10px; padding: 16px 20px; margin: 20px 0; }
    .info-block .lbl { font-size: 10px; color: #999; text-transform: uppercase; letter-spacing: 0.5px; }
    .info-block .val { font-weight: 700; font-size: 14px; margin-top: 3px; color: #1a1a1a; }
    .info-block .sub { font-size: 12px; color: #666; margin-top: 2px; }
    .status-chip { display: inline-block; padding: 3px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; background: #fef9ec; color: #d97706; border: 1px solid #fde68a; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    thead tr { background: #1a3a5c; }
    th { padding: 10px 12px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: white; }
    th:not(:first-child) { text-align: right; }
    .footer { text-align: center; font-size: 11px; color: #aaa; margin-top: 32px; padding-top: 20px; border-top: 1px solid #eee; }
    ${po.notes ? '.notes-box { background: #f8f9fb; border-left: 4px solid #185fa5; padding: 12px 16px; border-radius: 0 8px 8px 0; margin-top: 20px; font-size: 13px; color: #555; }' : ''}
  </style>
</head>
<body>

  <div class="header">
    <div class="brand-area">
      <img src="${LOGO_URL}" alt="Real Distribuidor" />
      <div class="brand-text">
        <div class="brand"><span>REAL</span> DISTRIBUIDOR</div>
        <div class="address">
          5701 Ogden Ave, Cicero, IL 60804<br>
          TEL: (630)-215-6252
        </div>
      </div>
    </div>
    <div class="po-meta">
      <div class="label">Purchase Order #</div>
      <div class="value">${shortId}</div>
      <div class="date">Issued: ${fmtDate(po.createdAt as any)}</div>
    </div>
  </div>

  <div class="info-grid">
    <div class="info-block">
      <div class="lbl">Supplier</div>
      <div class="val">${po.supplier.name}</div>
      ${po.supplier.phone ? `<div class="sub">${po.supplier.phone}</div>` : ''}
      ${po.supplier.address ? `<div class="sub">${po.supplier.address}</div>` : ''}
    </div>
    <div class="info-block">
      <div class="lbl">Status</div>
      <div class="val"><span class="status-chip">Sent</span></div>
      <div class="lbl" style="margin-top:12px">Expected Delivery</div>
      <div class="val" style="font-size:13px">${fmtDate(po.expectedDeliveryDate)}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="text-align:left">Product</th>
        <th style="text-align:right">Qty</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
      ${weightRow}
    </tbody>
  </table>

  ${po.notes ? `<div class="notes-box"><strong>Notes:</strong> ${po.notes}</div>` : ''}

  <div class="footer">
    Real Distribuidor · 5701 Ogden Ave, Cicero, IL 60804 · (630)-215-6252
  </div>

</body>
</html>`
}