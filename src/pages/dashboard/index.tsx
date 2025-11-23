import React, { useEffect, useState } from "react";
import StatCard from "../../components/ui/StatCard";
import BarChart from "../../components/ui/BarChart";
import { ApiHandler } from "../../lib/ApiHandler";
import UserCreatedLineChart from "../../components/ui/lineChart";
import { useNavigate } from "react-router-dom";
import { paths } from "../../config/paths";

type ChartData = {
  prompt: string;
  createdAt: number;
  updatedAt: number;
  createdAtDate?: string;
  updatedAtDate?: string;
};

const StaticDashboard: React.FC = () => {
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [totalPrompts, setTotalPrompts] = useState<number>(0);
  const [subscribedCount, setSubscribedCount] = useState<number>(0); // ✅ New state

  const [barChartData, setBarChartData] = useState<ChartData[]>([]);
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const yearOptions = Array.from(
    { length: 50 },
    (_, i) => new Date().getFullYear() - i
  );

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // ✅ Get prompts
        const promptResult = await ApiHandler<{
          data: any[];
          pagination: { total: number };
        }>({
          method: "GET",
          url: "/admin/prompts",
        });
        let data = promptResult.data || [];
        data.sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        const bottom5 = data.slice(-5);
        const now = new Date();
        const chartData = bottom5.map((item) => ({
          prompt: item.name,
          createdAt: Math.floor(
            (now.getTime() - new Date(item.createdAt).getTime()) /
              (1000 * 60 * 60 * 24)
          ),
          updatedAt: Math.floor(
            (now.getTime() - new Date(item.updatedAt).getTime()) /
              (1000 * 60 * 60 * 24)
          ),
          createdAtDate: item.createdAt,
          updatedAtDate: item.updatedAt,
        }));
        setBarChartData(chartData);
        if (
          promptResult.pagination &&
          typeof promptResult.pagination.total === "number"
        ) {
          setTotalPrompts(promptResult.pagination.total);
        }

        // ✅ Get users
        const userResult = await ApiHandler<{
          data: any[];
          pagination: { total: number };
        }>({
          method: "GET",
          url: "/admin/users",
          params: { page: 1, limit: 1000 }, // get many users to calculate subscribed count
        });

        const users = userResult.data || [];

        if (
          userResult.pagination &&
          typeof userResult.pagination.total === "number"
        ) {
          setTotalUsers(userResult.pagination.total);
        }

        // ✅ Count isSubscribed
        const subscribed = users.filter((u) => u.isSubscribed === true).length;
        setSubscribedCount(subscribed);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="rounded-xl bg-white shadow-sm p-2 w-full h-[82vh] flex flex-col">
      <div className="flex flex-1 flex-col gap-4 p-4 w-full max-w-[1200px] max-h-[73vh]">
        <div className="grid gap-6 md:grid-cols-3 text-left">
          <StatCard
            title="Total Users"
            value={totalUsers}
            onClick={() => 
              navigate(paths.app.users.getHref())}
            className="bg-gray-100"
          />
          <StatCard
            title="Total Prompts"
            value={totalPrompts}
            className="bg-gray-100"
          />
          <StatCard
            title="Subscribed Users"
            value={`+${subscribedCount}`}
            className="bg-gray-100"
          />
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 bg-gradient-to-br from-[#f0f4ff] to-[#dfe6ff] p-2 rounded-xl shadow h-full">
            <div className="flex justify-between items-center mb-1">
              <h2 className="text-lg text-left text-gray-600 font-semibold mb-4">
                Monthly Users Created
              </h2>
              <select
                id="year-select"
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value, 10))}
                className="border border-gray-400 rounded px-2 py-1"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <UserCreatedLineChart selectedYear={year} />
          </div>

          <div className="flex-1 bg-gradient-to-br from-[#f0f4ff] to-[#dfe6ff] p-2 rounded-xl shadow">
            <h2 className="text-lg text-left text-gray-600 font-semibold mb-3">
              Prompts
            </h2>
            <BarChart data={barChartData} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaticDashboard;
