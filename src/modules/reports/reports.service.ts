import dayjs from 'dayjs';
import { Types } from 'mongoose';

import { PurchaseOrderModel } from '../../models/purchase-order.model.js';
import { toCsv } from '../../utils/csv.js';

export const spendByVendor = async ({
  from,
  to,
  vendorId,
  format
}: {
  from?: Date;
  to?: Date;
  vendorId?: string;
  format?: 'json' | 'csv';
}) => {
  const match: Record<string, unknown> = {};
  if (from || to) {
    match.issueDate = {};
    if (from) match.issueDate.$gte = from;
    if (to) match.issueDate.$lte = to;
  }
  if (vendorId) match.vendorId = new Types.ObjectId(vendorId);

  const rows = await PurchaseOrderModel.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$vendorId',
        total: { $sum: '$grandTotal' },
        count: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: 'vendors',
        localField: '_id',
        foreignField: '_id',
        as: 'vendor'
      }
    },
    { $unwind: '$vendor' },
    {
      $project: {
        vendorId: '$vendor._id',
        vendorName: '$vendor.name',
        total: 1,
        count: 1
      }
    },
    { $sort: { total: -1 } }
  ]);

  if (format === 'csv') {
    return {
      contentType: 'text/csv',
      body: toCsv(
        rows.map((row) => ({
          vendorId: row.vendorId.toString(),
          vendorName: row.vendorName,
          total: row.total,
          count: row.count
        }))
      )
    };
  }

  return {
    contentType: 'application/json',
    body: { rows }
  };
};

export const purchaseOrdersByMonth = async ({
  year,
  format
}: {
  year: number;
  format?: 'json' | 'csv';
}) => {
  const start = dayjs().year(year).startOf('year').toDate();
  const end = dayjs().year(year).endOf('year').toDate();

  const rows = await PurchaseOrderModel.aggregate([
    {
      $match: {
        issueDate: { $gte: start, $lte: end }
      }
    },
    {
      $group: {
        _id: { $month: '$issueDate' },
        total: { $sum: '$grandTotal' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id': 1 } }
  ]);

  const result = rows.map((row) => ({
    month: row._id,
    total: row.total,
    count: row.count
  }));

  if (format === 'csv') {
    return {
      contentType: 'text/csv',
      body: toCsv(
        result.map((row) => ({
          month: row.month,
          total: row.total,
          count: row.count
        }))
      )
    };
  }

  return {
    contentType: 'application/json',
    body: { rows: result }
  };
};
