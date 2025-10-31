import dayjs from 'dayjs';

import { PurchaseOrderModel } from '../../models/purchase-order.model.js';

const rangeToDates = (range: string) => {
  const now = dayjs();
  switch (range) {
    case 'this_month':
      return {
        from: now.startOf('month').toDate(),
        to: now.endOf('month').toDate()
      };
    case 'last_90d':
      return {
        from: now.subtract(90, 'day').toDate(),
        to: now.toDate()
      };
    case 'last_30d':
    default:
      return {
        from: now.subtract(30, 'day').toDate(),
        to: now.toDate()
      };
  }
};

export const getOverviewMetrics = async (range: string) => {
  const { from, to } = rangeToDates(range);

  const [summary] = await PurchaseOrderModel.aggregate([
    {
      $match: {
        issueDate: { $gte: from, $lte: to }
      }
    },
    {
      $facet: {
        overview: [
          {
            $group: {
              _id: null,
              countPOs: { $sum: 1 },
              sumSpend: { $sum: '$grandTotal' },
              avgPO: { $avg: '$grandTotal' },
              itemsAdded: {
                $sum: {
                  $sum: '$lineItems.quantity'
                }
              }
            }
          }
        ],
        topVendors: [
          {
            $group: {
              _id: '$vendorId',
              spend: { $sum: '$grandTotal' }
            }
          },
          { $sort: { spend: -1 } },
          { $limit: 5 },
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
              _id: 0,
              vendorId: '$vendor._id',
              vendorName: '$vendor.name',
              spend: 1
            }
          }
        ]
      }
    },
    {
      $project: {
        overview: { $arrayElemAt: ['$overview', 0] },
        topVendors: 1
      }
    }
  ]);

  const overview = summary?.overview ?? {};
  const topVendors = summary?.topVendors ?? [];

  return {
    range,
    countPOs: overview.countPOs ?? 0,
    sumSpend: overview.sumSpend ?? 0,
    avgPO: overview.avgPO ?? 0,
    itemsAdded: overview.itemsAdded ?? 0,
    topVendors
  };
};
