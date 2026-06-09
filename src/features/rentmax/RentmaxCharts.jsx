import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  Legend,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

function tooltipStyle({ isDark, chartGrid, chartText }) {
  return {
    background: isDark ? "#0b131e" : "#ffffff",
    borderColor: chartGrid,
    color: chartText,
  };
}

function axisTick(chartText) {
  return { fill: chartText, fontSize: 11 };
}

export default function RentmaxChart({
  type,
  data,
  chartGrid,
  chartText,
  chartBarA,
  chartBarB,
  isDark,
}) {
  const tooltip = tooltipStyle({ isDark, chartGrid, chartText });
  const tick = axisTick(chartText);

  if (type === "income-costs") {
    return (
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data}>
          <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
          <XAxis dataKey="name" tick={tick} />
          <YAxis tick={tick} />
          <Tooltip contentStyle={tooltip} />
          <Bar dataKey="amount" name="Amount" fill={chartBarA} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  if (type === "cash-flow-projection") {
    return (
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data}>
          <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
          <XAxis dataKey="year" tick={tick} />
          <YAxis tick={tick} />
          <Tooltip contentStyle={tooltip} />
          <Line type="monotone" dataKey="cashFlow" name="Annual cash flow" stroke={chartBarA} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (type === "equity-loan-balance") {
    return (
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data}>
          <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
          <XAxis dataKey="year" tick={tick} />
          <YAxis tick={tick} />
          <Tooltip contentStyle={tooltip} />
          <Legend wrapperStyle={{ color: chartText, fontSize: 11 }} />
          <Line type="monotone" dataKey="equity" name="Equity" stroke={chartBarA} strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="loanBalance" name="Loan balance" stroke={chartBarB} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (type === "rent-cash-flow") {
    return (
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data}>
          <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
          <XAxis dataKey="name" tick={tick} />
          <YAxis tick={tick} />
          <Tooltip contentStyle={tooltip} />
          <Legend wrapperStyle={{ color: chartText, fontSize: 11 }} />
          <Bar dataKey="rent" name="Rent" fill={chartBarA} radius={[6, 6, 0, 0]} />
          <Bar dataKey="cashFlow" name="Cash Flow" fill={chartBarB} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  if (type === "return-metrics") {
    return (
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data}>
          <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
          <XAxis dataKey="name" tick={tick} />
          <YAxis tick={tick} />
          <Tooltip contentStyle={tooltip} />
          <Legend wrapperStyle={{ color: chartText, fontSize: 11 }} />
          <Bar dataKey="capRate" name="Cap Rate" fill={chartBarB} radius={[6, 6, 0, 0]} />
          <Bar dataKey="coc" name="CoC" fill={chartBarA} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  if (type === "portfolio-cash-flow") {
    return (
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data}>
          <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
          <XAxis dataKey="name" tick={tick} />
          <YAxis tick={tick} />
          <Tooltip contentStyle={tooltip} />
          <Bar dataKey="cashFlow" fill={chartBarA} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  if (type === "portfolio-cap-rate") {
    return (
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data}>
          <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
          <XAxis dataKey="name" tick={tick} />
          <YAxis tick={tick} />
          <Tooltip contentStyle={tooltip} />
          <Bar dataKey="capRate" fill={chartBarB} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  return null;
}
