import { useState, useEffect } from "react";
import { toast } from "sonner";
import { getFinancialReportData, FinancialReportRow } from "@/services/adminService";
import { formatNaira } from "@/data/rooms";

export function FinancialReportsView() {
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly" | "ytd">("monthly");
  const [report, setReport] = useState<{
    rows: FinancialReportRow[];
    totalGrossRevenue: number;
    totalTaxes: number;
    totalNetRevenue: number;
    periodLabel: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReport() {
      setLoading(true);
      try {
        const res = await getFinancialReportData(period);
        setReport(res);
      } catch (err) {
        console.error("Failed to generate report:", err);
        toast.error("Failed to generate financial statement");
      } finally {
        setLoading(false);
      }
    }
    loadReport();
  }, [period]);

  const handleDownloadCSV = () => {
    if (!report || report.rows.length === 0) {
      toast.error("No data available to export");
      return;
    }

    const headers = [
      "Reference",
      "Guest Name",
      "Method",
      "Gross Amount (NGN)",
      "Tax (NGN)",
      "Net Amount (NGN)",
      "Status",
      "Date",
    ];
    const csvRows = [
      headers.join(","),
      ...report.rows.map((r) =>
        [
          `"${r.reference}"`,
          `"${r.guest_name}"`,
          `"${r.method}"`,
          r.amount,
          r.tax_amount,
          r.net_amount,
          `"${r.status}"`,
          `"${r.date}"`,
        ].join(","),
      ),
    ];

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `Skyline_Suites_Financial_Report_${period}_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Financial report exported to CSV successfully!");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-b border-outline-variant/40 pb-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-primary">
            Financial Audit Statements & Reports
          </h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Detailed revenue breakdowns, tax ledger calculations, and exportable financial audit
            statements.
          </p>
        </div>

        {/* Export & Print Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCSV}
            className="px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-emerald-900 transition-colors shadow-sm flex items-center gap-2"
          >
            <span>📥 Export CSV Report</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2 bg-surface-container border border-outline-variant/60 text-primary rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-surface-container-high transition-colors flex items-center gap-2"
          >
            <span>🖨️ Print Statement</span>
          </button>
        </div>
      </div>

      {/* Period Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {(["daily", "weekly", "monthly", "ytd"] as const).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
              period === p
                ? "bg-primary text-white shadow-sm"
                : "bg-white border border-outline-variant/60 text-on-surface-variant hover:bg-surface-container-low"
            }`}
          >
            {p === "daily"
              ? "Today (24h)"
              : p === "weekly"
                ? "Last 7 Days"
                : p === "monthly"
                  ? "This Month (30d)"
                  : "Year To Date (YTD)"}
          </button>
        ))}
      </div>

      {/* Summary KPI Cards */}
      {loading ? (
        <div className="py-12 text-center text-xs text-on-surface-variant flex items-center justify-center gap-2 bg-white rounded-2xl border border-outline-variant/60">
          <span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span>Generating ledger statement...</span>
        </div>
      ) : report ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-1">
              <span className="text-[11px] font-bold text-emerald-900 uppercase tracking-widest block">
                Gross Confirmed Revenue
              </span>
              <p className="font-display text-2xl font-bold text-emerald-950">
                {formatNaira(report.totalGrossRevenue)}
              </p>
              <span className="text-[10px] text-emerald-800 font-semibold">
                Period: {report.periodLabel}
              </span>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-1">
              <span className="text-[11px] font-bold text-amber-900 uppercase tracking-widest block">
                Statutory Tax Ledger (7.5%)
              </span>
              <p className="font-display text-2xl font-bold text-amber-950">
                {formatNaira(report.totalTaxes)}
              </p>
              <span className="text-[10px] text-amber-800 font-semibold">
                Lagos State Hotel Occupancy Tax
              </span>
            </div>

            <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 space-y-1">
              <span className="text-[11px] font-bold text-secondary uppercase tracking-widest block">
                Net Operating Profit
              </span>
              <p className="font-display text-2xl font-bold text-primary">
                {formatNaira(report.totalNetRevenue)}
              </p>
              <span className="text-[10px] text-on-surface-variant font-semibold">
                {report.rows.filter((r) => r.status === "Successful").length} Successful
                Transactions
              </span>
            </div>
          </div>

          {/* Detailed Ledger Table */}
          {report.rows.length === 0 ? (
            <div className="py-12 text-center space-y-2 bg-white rounded-2xl border border-dashed border-outline-variant/60">
              <p className="text-sm font-semibold text-primary">No Transactions Recorded</p>
              <p className="text-xs text-on-surface-variant">
                There are no financial records for the selected time period.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-outline-variant/60 rounded-2xl overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-container-low text-on-surface-variant uppercase tracking-wider text-[10px] border-b border-outline-variant/40 font-bold">
                    <tr>
                      <th className="p-3.5">Payment Ref</th>
                      <th className="p-3.5">Guest Name</th>
                      <th className="p-3.5">Method</th>
                      <th className="p-3.5">Gross Amount</th>
                      <th className="p-3.5">Tax (7.5%)</th>
                      <th className="p-3.5">Net Amount</th>
                      <th className="p-3.5">Date</th>
                      <th className="p-3.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/30 text-on-surface-variant">
                    {report.rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-surface-container-low/50 transition-colors">
                        <td className="p-3.5 font-mono font-bold text-primary">{row.reference}</td>
                        <td className="p-3.5 font-semibold text-primary">{row.guest_name}</td>
                        <td className="p-3.5 font-medium">{row.method}</td>
                        <td className="p-3.5 font-mono font-bold text-primary">
                          {formatNaira(row.amount)}
                        </td>
                        <td className="p-3.5 font-mono text-amber-800 font-semibold">
                          {formatNaira(row.tax_amount)}
                        </td>
                        <td className="p-3.5 font-mono text-emerald-800 font-bold">
                          {formatNaira(row.net_amount)}
                        </td>
                        <td className="p-3.5 text-[11px]">{row.date}</td>
                        <td className="p-3.5 text-right">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              row.status === "Successful"
                                ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                                : row.status === "Pending"
                                  ? "bg-amber-100 text-amber-900 border border-amber-300"
                                  : "bg-rose-100 text-rose-900 border border-rose-300"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
