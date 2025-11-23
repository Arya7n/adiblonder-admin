import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { ApiHandler } from "../../lib/ApiHandler";

interface Props {
  selectedYear: number;
}

type User = {
  createdAt: string;
};

type MonthCount = {
  month: string;
  created: number;
};

function getAllMonths(year: number): MonthCount[] {
  return Array.from({ length: 12 }, (_, i) => ({
    month: `${year}-${String(i + 1).padStart(2, "0")}`,
    created: 0,
  }));
}

function getUsersPerMonth(users: User[], selectedYear: number): MonthCount[] {
  const base = getAllMonths(selectedYear);
  const map: Record<string, number> = {};

  users.forEach((user) => {
    const date = new Date(user.createdAt);
    if (date.getFullYear() === selectedYear) {
      const monthKey = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;
      map[monthKey] = (map[monthKey] || 0) + 1;
    }
  });

  return base.map((item) => ({
    month: item.month,
    created: map[item.month] || 0,
  }));
}

const formatMonth = (key: string) => {
  const [, m] = key.split("-");
  const date = new Date(2000, Number(m) - 1);
  return date.toLocaleString("default", { month: "short" });
};

const UserCreatedLineChart: React.FC<Props> = ({ selectedYear }) => {
  const [data, setData] = useState<MonthCount[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await ApiHandler<{ data: User[] }>({
          method: "GET",
          url: "/admin/users",
          params: {
            year: selectedYear,
            limit: 10000,
          },
        });

        const users = response.data || [];
        const result = getUsersPerMonth(users, selectedYear);
        setData(result);
      } catch (error) {
        console.error("Failed to fetch users for line chart:", error);
        setData(getAllMonths(selectedYear)); // fallback with zeros
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [selectedYear]);

  const isAllZero = data.every((d) => d.created === 0);

  return (
    <div className="relative h-[300px]">
      {loading ? (
        <div className="flex justify-center items-center h-full text-gray-500">
          Loading chart...
        </div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ left: 8, right: 12 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="month"
                tickFormatter={formatMonth}
                tickLine={false}
                axisLine={false}
                tickMargin={10}
              />
              <YAxis
                allowDecimals={false}
                label={{ value: "Count", angle: -90, position: "insideLeft" }}
              />
              <Tooltip
                formatter={(value: number) => value.toString()}
                labelFormatter={(label: string) =>
                  `Month: ${formatMonth(label)}`
                }
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="created"
                name="Users Created"
                stroke="#696CFF"
                dot
              />
            </LineChart>
          </ResponsiveContainer>

          {/* Overlay Message */}
          {isAllZero && (
            <div className="absolute inset-0 flex justify-center items-center pointer-events-none">
              <div className="text-gray-500 text-sm font-medium bg-white/80 px-4 py-2 rounded shadow-md">
                No user creation data available for {selectedYear}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default UserCreatedLineChart;
