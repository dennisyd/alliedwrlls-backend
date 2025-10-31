import { execFile } from 'child_process';
import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import { promisify } from 'util';
import yaml from 'js-yaml';

import { env } from '../../config/env.js';
import type { Company } from '../../models/company.model.js';
import type { PurchaseOrder } from '../../models/purchase-order.model.js';
import type { Vendor } from '../../models/vendor.model.js';

const execFileAsync = promisify(execFile);

interface PdfPayload {
  purchaseOrder: PurchaseOrder;
  company: Company;
  vendor: Vendor;
}

const formatDate = (value?: Date) =>
  value ? new Intl.DateTimeFormat('en-US').format(new Date(value)) : null;

const formatCurrency = (value: number) => value.toFixed(2);

const buildYaml = ({ purchaseOrder, company, vendor }: PdfPayload) => {
  const data = {
    poNumber: purchaseOrder.poNumber,
    issueDate: formatDate(purchaseOrder.issueDate),
    dueDate: formatDate(purchaseOrder.dueDate),
    currency: purchaseOrder.currency,
    terms: purchaseOrder.terms,
    notes: purchaseOrder.notes,
    company,
    vendor,
    shipTo: purchaseOrder.shipTo,
    billTo: purchaseOrder.billTo,
    totals: {
      subTotal: formatCurrency(purchaseOrder.subTotal),
      discount: formatCurrency(purchaseOrder.discount),
      shipping: formatCurrency(purchaseOrder.shipping),
      taxes: purchaseOrder.taxes.map((tax) => ({
        ...tax,
        amount: formatCurrency(tax.amount)
      })),
      grandTotal: formatCurrency(purchaseOrder.grandTotal)
    },
    lineItems: purchaseOrder.lineItems.map((item) => ({
      ...item,
      unitPrice: formatCurrency(item.unitPrice),
      lineTotal: formatCurrency(item.lineTotal)
    }))
  };
  return yaml.dump(data, { skipInvalid: true });
};

export const generatePurchaseOrderPdf = async ({
  purchaseOrder,
  company,
  vendor
}: PdfPayload): Promise<Buffer> => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'allied-po-'));
  const yamlPath = path.join(tempDir, 'data.yaml');
  const pdfPath = path.join(tempDir, 'purchase-order.pdf');
  const bodyPath = path.join(tempDir, 'body.md');

  await fs.writeFile(yamlPath, buildYaml({ purchaseOrder, company, vendor }), 'utf8');
  await fs.writeFile(
    bodyPath,
    '# Purchase Order\n\nThis document was generated automatically.',
    'utf8'
  );

  try {
    await execFileAsync('pandoc', [
      bodyPath,
      '--template',
      env.PDF_TEMPLATE_PATH,
      '--from',
      'markdown',
      '--pdf-engine=xelatex',
      '--metadata-file',
      yamlPath,
      '--output',
      pdfPath
    ]);
  } catch (error) {
    throw new Error(
      `Failed to generate PDF via Pandoc. Ensure pandoc & xelatex are installed. ${String(
        error
      )}`
    );
  }

  const buffer = await fs.readFile(pdfPath);
  await fs.rm(tempDir, { recursive: true, force: true });
  return buffer;
};
