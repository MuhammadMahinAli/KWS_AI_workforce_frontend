"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const DATA = [
  { day: "Mon", calls: 22, interested: 5, demos: 2 },
  { day: "Tue", calls: 26, interested: 6, demos: 2 },
  { day: "Wed", calls: 24, interested: 7, demos: 3 },
  { day: "Thu", calls: 28, interested: 8, demos: 3 },
  { day: "Fri", calls: 24, interested: 5, demos: 1 },
  { day: "Sat", calls: 18, interested: 3, demos: 1 },
];

export default function WeeklyPerformanceChart() {
  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={DATA} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#DCE6F4" />
          <XAxis dataKey="day" stroke="#555F73" fontSize={12} />
          <YAxis stroke="#555F73" fontSize={12} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              borderColor: "#DCE6F4",
              borderRadius: "12px",
              fontSize: "13px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Bar dataKey="calls" name="Simulated Calls" fill="#1767E5" radius={[6, 6, 0, 0]} />
          <Bar dataKey="interested" name="Interested" fill="#16A34A" radius={[6, 6, 0, 0]} />
          <Bar dataKey="demos" name="Demos Booked" fill="#1046B5" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
