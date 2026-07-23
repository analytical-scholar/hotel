import { PaymentAnalyticsData } from "@/services/reportsService";
import { formatNaira } from "@/data/rooms";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface PaymentAnalyticsViewProps {
  data: PaymentAnalyticsData;
}

const PAYMENT_COLORS = ["#0F172A", "#059669"];

export function PaymentAnalyticsView({ data }: PaymentAnalyticsViewProps) {
  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Total Payments Volume
          </span>
          <p className="text-2xl font-bold font-display text-primary truncate">
            {formatNaira(data.totalPaymentsAmount)}
          </p>
          <p className="text-xs text-on-surface-variant">{data.totalPaymentsCount} Transactions</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Successful Settlement
          </span>
          <p className="text-2xl font-bold font-display text-emerald-800 truncate">
            {formatNaira(data.successfulAmount)}
          </p>
          <p className="text-xs text-emerald-800 font-semibold">
            {data.successfulCount} Cleared Payments
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-amber-900 uppercase tracking-wider">
            Pending Bank Verification
          </span>
          <p className="text-2xl font-bold font-display text-amber-950 truncate">
            {formatNaira(data.pendingAmount)}
          </p>
          <p className="text-xs text-amber-800 font-semibold">
            {data.pendingCount} Awaiting Review
          </p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Average Transaction
          </span>
          <p className="text-2xl font-bold font-display text-primary truncate">
            {formatNaira(data.averageTransactionAmount)}
          </p>
          <p className="text-xs text-on-surface-variant">Per Guest Payment</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gateway Comparison */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-primary font-display">
              Payment Channel Performance
            </h3>
            <p className="text-xs text-on-surface-variant">
              Direct Comparison: Bank Transfer vs Paystack Card Gateway
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 uppercase">Bank Transfer</span>
                <span className="text-xs font-bold px-2 py-0.5 bg-slate-200 text-slate-800 rounded-full">
                  GTBank
                </span>
              </div>
              <p className="text-xl font-bold font-display text-primary">
                {formatNaira(data.bankTransferAmount)}
              </p>
              <p className="text-xs text-slate-600 font-medium">
                {data.bankTransferCount} Transactions processed
              </p>
            </div>

            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-950 uppercase">
                  Paystack Gateway
                </span>
                <span className="text-xs font-bold px-2 py-0.5 bg-emerald-200 text-emerald-900 rounded-full">
                  Instant Card
                </span>
              </div>
              <p className="text-xl font-bold font-display text-emerald-950">
                {formatNaira(data.paystackAmount)}
              </p>
              <p className="text-xs text-emerald-800 font-medium">
                {data.paystackCount} Instant settlement transactions
              </p>
            </div>
          </div>
        </div>

        {/* Payment Distribution Chart */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-primary font-display">Payment Channel Share</h3>
            <p className="text-xs text-on-surface-variant">
              Transaction count distribution by gateway choice
            </p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.paymentMethodDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={75}
                  dataKey="value"
                  nameKey="name"
                >
                  {data.paymentMethodDistribution.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PAYMENT_COLORS[index % PAYMENT_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number | string | Array<number | string>) => [
                    `${val} Payments`,
                    "Transactions",
                  ]}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
