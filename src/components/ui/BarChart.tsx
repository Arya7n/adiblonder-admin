import React from "react";
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";

type ChartData = {
  prompt: string;
  createdAt: number;
  updatedAt: number;
  createdAtDate?: string;
  updatedAtDate?: string;
};

type PromptsBarChartProps = {
  data: ChartData[];
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const createdAtDate = payload[0]?.payload?.createdAtDate;
    const updatedAtDate = payload[0]?.payload?.updatedAtDate;
    return (
      <div className="custom-tooltip rounded-md text-left bg-white p-2 border border-gray-300 shadow-sm">
        <p className="font-semibold">{`Prompt: ${label}`}</p>
        <p>
          {`Created At: ${
            createdAtDate
              ? new Date(createdAtDate).toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })
              : `${payload[0].payload.createdAt} days ago`
          }`}
        </p>
        <p>
          {`Updated At: ${
            updatedAtDate
              ? new Date(updatedAtDate).toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })
              : `${payload[0].payload.updatedAt} days ago`
          }`}
        </p>
      </div>
    );
  }
  return null;
};

const PromptsBarChart: React.FC<PromptsBarChartProps> = ({ data }) => {
  const hasData = data && data.length > 0;

  return (
    <div className="relative w-full h-[310px]">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart data={data.length ? data : [{}]}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="prompt" />
          <YAxis
            label={{ value: "Days ago", angle: -90, position: "insideLeft" }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar
            dataKey="createdAt"
            fill="#3b82f6"
            name="Created At"
            radius={[4, 4, 0, 0]}
            isAnimationActive={hasData}
          />
          <Bar
            dataKey="updatedAt"
            fill="#6366f1"
            name="Updated At"
            radius={[4, 4, 0, 0]}
            isAnimationActive={hasData}
          />
        </RechartsBarChart>
      </ResponsiveContainer>

      {!hasData && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <p className="text-gray-500 text-sm bg-white px-4 py-1 rounded shadow">
            No data available
          </p>
        </div>
      )}
    </div>
  );
};

export default PromptsBarChart;
