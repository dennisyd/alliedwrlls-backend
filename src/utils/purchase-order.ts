export interface LineItemInput {
  sku?: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
}

export interface TaxInput {
  name: string;
  rate: number;
}

export interface PurchaseOrderTotalsInput {
  lineItems: LineItemInput[];
  discount?: number;
  shipping?: number;
  taxes?: TaxInput[];
}

const toCents = (value: number) => Math.round(value * 100);
const fromCents = (value: number) => Math.round(value) / 100;

export const computeTotals = ({
  lineItems,
  discount = 0,
  shipping = 0,
  taxes = []
}: PurchaseOrderTotalsInput) => {
  const normalizedItems = lineItems.map((item) => {
    const qty = Math.max(0, item.quantity);
    const price = Math.max(0, item.unitPrice);
    const lineTotalCents = toCents(qty * price);
    return {
      ...item,
      quantity: qty,
      unitPrice: price,
      lineTotal: fromCents(lineTotalCents)
    };
  });

  const subTotalCents = normalizedItems.reduce(
    (acc, item) => acc + toCents(item.lineTotal),
    0
  );

  const taxesWithAmounts = taxes.map((tax) => {
    const amount = fromCents((subTotalCents * tax.rate) / 100);
    return { ...tax, amount };
  });

  const discountCents = toCents(Math.max(0, discount));
  const shippingCents = toCents(Math.max(0, shipping));
  const taxesCents = taxesWithAmounts.reduce(
    (acc, tax) => acc + toCents(tax.amount),
    0
  );

  const grandTotalCents =
    subTotalCents - discountCents + shippingCents + taxesCents;

  return {
    lineItems: normalizedItems,
    subTotal: fromCents(subTotalCents),
    discount: fromCents(discountCents),
    shipping: fromCents(shippingCents),
    taxes: taxesWithAmounts,
    grandTotal: fromCents(grandTotalCents)
  };
};
