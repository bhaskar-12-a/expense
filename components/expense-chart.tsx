"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TrendingUp, PieChartIcon, BarChart3 } from "lucide-react"
import type { Expense } from "./expense-tracker"

interface ExpenseChartProps {
  expenses: Expense[]
}

const categoryColors = {
  Food: "#f97316",
  Transport: "#3b82f6",
  Groceries: "#10b981",
  Bills: "#ef4444",
  Other: "#6b7280",
}

export default function ExpenseChart({ expenses }: ExpenseChartProps) {
  // Calculate category-wise expenses
  const categoryData = useMemo(() => {
    const categoryTotals = expenses.reduce(
      (acc, expense) => {
        acc[expense.category] = (acc[expense.category] || 0) + expense.amount
        return acc
      },
      {} as Record<string, number>,
    )

    return Object.entries(categoryTotals).map(([category, amount]) => ({
      category,
      amount,
      fill: categoryColors[category as keyof typeof categoryColors] || "#6b7280",
    }))
  }, [expenses])

  // Calculate monthly expenses for trend chart
  const monthlyData = useMemo(() => {
    const monthlyTotals = expenses.reduce(
      (acc, expense) => {
        const date = new Date(expense.date)
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
        const monthName = date.toLocaleDateString("en-IN", { month: "short", year: "numeric" })

        if (!acc[monthKey]) {
          acc[monthKey] = { month: monthName, amount: 0, key: monthKey }
        }
        acc[monthKey].amount += expense.amount
        return acc
      },
      {} as Record<string, { month: string; amount: number; key: string }>,
    )

    return Object.values(monthlyTotals)
      .sort((a, b) => a.key.localeCompare(b.key))
      .slice(-6) // Show last 6 months
  }, [expenses])

  // Calculate daily expenses for the last 7 days
  const dailyData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - i)
      return date.toISOString().split("T")[0]
    }).reverse()

    return last7Days.map((dateStr) => {
      const dayExpenses = expenses.filter((expense) => expense.date === dateStr)
      const total = dayExpenses.reduce((sum, expense) => sum + expense.amount, 0)
      const date = new Date(dateStr)
      const dayName = date.toLocaleDateString("en-IN", { weekday: "short" })

      return {
        day: dayName,
        amount: total,
        date: dateStr,
      }
    })
  }, [expenses])

  const chartConfig = {
    amount: {
      label: "Amount (₹)",
      color: "hsl(var(--chart-1))",
    },
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="category" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="category" className="flex items-center gap-2">
            <PieChartIcon className="w-4 h-4" />
            By Category
          </TabsTrigger>
          <TabsTrigger value="trend" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Monthly Trend
          </TabsTrigger>
          <TabsTrigger value="daily" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Last 7 Days
          </TabsTrigger>
        </TabsList>

        {/* Category-wise Pie Chart */}
        <TabsContent value="category">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChartIcon className="w-5 h-5" />
                Expenses by Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <ChartContainer config={chartConfig} className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="amount"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            formatter={(value) => [`₹${Number(value).toLocaleString("en-IN")}`, "Amount"]}
                          />
                        }
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartContainer>

                <div className="space-y-3">
                  <h4 className="font-semibold">Category Breakdown</h4>
                  {categoryData.map((item) => (
                    <div key={item.category} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 rounded-full" style={{ backgroundColor: item.fill }} />
                        <span className="font-medium">{item.category}</span>
                      </div>
                      <span className="font-semibold">₹{item.amount.toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Monthly Trend Line Chart */}
        <TabsContent value="trend">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Monthly Spending Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`} />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          formatter={(value) => [`₹${Number(value).toLocaleString("en-IN")}`, "Total Expenses"]}
                        />
                      }
                    />
                    <Line
                      type="monotone"
                      dataKey="amount"
                      stroke="hsl(var(--chart-1))"
                      strokeWidth={3}
                      dot={{ fill: "hsl(var(--chart-1))", strokeWidth: 2, r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Daily Bar Chart */}
        <TabsContent value="daily">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Last 7 Days Spending
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis tickFormatter={(value) => `₹${value}`} />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          formatter={(value) => [`₹${Number(value).toLocaleString("en-IN")}`, "Daily Expenses"]}
                        />
                      }
                    />
                    <Bar dataKey="amount" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
