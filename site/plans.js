// The plans the site shows. Each is the same as a file of the repository, which a test checks.

/** A plan that may run: examples/monthly-sales-report.vpf.json. */
export const EXAMPLE = {
  "$schema": "vpf/1",
  "wish": "The monthly sales report, sent to the team",
  "limits": {
    "repeats": 2
  },
  "steps": [
    {
      "id": "numbers",
      "do": "Export last month's sales to report/sales.csv.",
      "by": "algorithm",
      "run": "export-sales --month last --out report/sales.csv",
      "on_fail": "agent"
    },
    {
      "id": "report",
      "do": "Write report/report.md from report/sales.csv: the total, the three best products and what changed since the month before.",
      "by": "agent",
      "tools": [
        "read",
        "write"
      ],
      "proof": [
        {
          "by": "algorithm",
          "needs": [
            {
              "need": "files",
              "path": "report/report.md"
            }
          ]
        },
        {
          "by": "agent",
          "check": "Every number in the report is the same as in report/sales.csv."
        },
        {
          "by": "person",
          "ask": "Is this report ready to send?"
        }
      ]
    },
    {
      "id": "send",
      "do": "Send report/report.md to the team.",
      "by": "algorithm",
      "run": "send-mail --to team --file report/report.md"
    }
  ]
};

/** A plan with six problems: conformance/plans/several-problems.vpf.json. */
export const BROKEN = {
  "$schema": "vpf/1",
  "wish": "The weekly stock count",
  "steps": [
    {
      "id": "Count",
      "do": "Count the stock into stock/count.csv.",
      "by": "agent"
    },
    {
      "id": "order",
      "do": "Order what is missing.",
      "by": "person",
      "proof": {
        "by": "person"
      }
    },
    {
      "id": "compare",
      "do": "",
      "by": "algorithm",
      "proof": {
        "by": "agent"
      }
    }
  ]
};
