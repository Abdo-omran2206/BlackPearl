import React, { useEffect, useMemo, useState } from "react";
import { IconType } from "react-icons";
import {
  FaUsers,
  FaClock,
  FaArrowUp,
  FaBox,
  FaMoneyBillAlt,
} from "react-icons/fa";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

type AnalyticsPoint = {
  month: string;
  sales: number; // total sales amount or count depending on backend
  orders?: number;
  revenue?: number;
};

type DistributionSlice = {
  name: string;
  value: number;
};

type StatsResponse = {
  totalProducts: number;
  totalUsers: number;
  income: number; // upcoming or pipeline revenue
  expectedIncome: number;
  newestProductPrice?: number;
  productsChangePct?: null;
  usersChangePct?: null;
  revenueChangePct?: null;
};

const STATS_ENDPOINT = "/api/admin/products/stats";
const ANALYTICS_ENDPOINT = "/api/admin/sales/analytics";
const DISTRIBUTION_ENDPOINT = "/api/admin/products/distribution";

function StatCard({
  icon: Icon,
  title,
  value,
  change,
  color,
}: {
  icon: IconType;
  title: string;
  value: string | number;
  change?: number | null;
  color: string;
}) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm">{title}</p>
          <p className="text-3xl font-bold mt-2">{value}</p>
          {typeof change === "number" && (
            <div className="flex items-center mt-2 text-green-600 text-sm">
              <FaArrowUp className="mr-1" />
              <span>{change}% from last month</span>
            </div>
          )}
        </div>
        <div className={`${color} p-4 rounded-full`}>
          <Icon className="text-white text-2xl" />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard(): React.ReactElement {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsPoint[]>([]);
  const [distributionData, setDistributionData] = useState<DistributionSlice[]>(
    []
  );
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const COLORS = ["#10b981", "#ef4444", "#3b82f6"];

  useEffect(() => {
    let isMounted = true;
    async function loadAll() {
      setIsLoading(true);
      setError(null);
      try {
        const [statsRes, analyticsRes, distRes] = await Promise.all([
          fetch("http://localhost:5000" + STATS_ENDPOINT),
          fetch("http://localhost:5000" + ANALYTICS_ENDPOINT),
          fetch("http://localhost:5000" + DISTRIBUTION_ENDPOINT),
        ]);

        if (!statsRes.ok)
          throw new Error(`Stats request failed: ${statsRes.status}`);
        if (!analyticsRes.ok)
          throw new Error(`Analytics request failed: ${analyticsRes.status}`);
        if (!distRes.ok)
          throw new Error(`Distribution request failed: ${distRes.status}`);

        const statsJson: StatsResponse = await statsRes.json();
        const analyticsJson: AnalyticsPoint[] = await analyticsRes.json();
        const distJson: DistributionSlice[] = await distRes.json();

        if (!isMounted) return;
        setStats(statsJson);
        setAnalyticsData(analyticsJson);
        setDistributionData(distJson);
      } catch (e: unknown) {
        if (!isMounted) return;
        setError(e instanceof Error ? e.message : "Unknown error");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadAll();
    return () => {
      isMounted = false;
    };
  }, []);

  const formattedIncome = useMemo(() => {
    if (!stats) return "-";
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(stats.income);
  }, [stats]);

  const formattedExpectedIncome = useMemo(() => {
    if (!stats) return "-";
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(stats.expectedIncome);
  }, [stats]);

  return (
    <>
      <div>
        <h2 className="text-3xl font-bold text-gray-800 mb-8">
          Dashboard Overview
        </h2>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 text-black">
          <StatCard
            icon={FaBox}
            title="Total Products"
            value={stats ? stats.totalProducts : "-"}
            change={null}
            color="bg-blue-600"
          />
          <StatCard
            icon={FaUsers}
            title="Total Users"
            value={stats ? stats.totalUsers : "-"}
            change={null}
            color="bg-green-600"
          />
          <StatCard
            icon={FaMoneyBillAlt}
            title="Income"
            value={stats ? formattedIncome : "-"}
            change={null}
            color="bg-purple-600"
          />
          <StatCard
            icon={FaClock}
            title="Expected Income"
            value={stats ? formattedExpectedIncome : "-"}
            change={null}
            color="bg-orange-600"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6 text-black">
            <h3 className="text-xl font-bold mb-4 ">Sales Growth</h3>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analyticsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend height={50} />
                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  // activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10b981"
                  strokeWidth={2}
                  // activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-lg shadow p-6 text-black">
            <h3 className="text-xl font-bold mb-4">Product Categories</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(props: any) =>
                    `${props.name}: ${(props.percent * 100).toFixed(0)}%`
                  }
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {distributionData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        {isLoading && (
          <div className="mt-6 text-sm text-gray-500">Loading data...</div>
        )}
        {error && <div className="mt-6 text-sm text-red-600">{error}</div>}
      </div>
    </>
  );
}
