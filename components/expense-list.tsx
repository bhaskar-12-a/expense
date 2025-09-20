"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trash2, IndianRupee, Calendar, StickyNote, Filter } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Expense } from "./expense-tracker"

interface ExpenseListProps {
  expenses: Expense[]
  onDelete: (id: string) => void
}

const categoryColors = {
  Food: "bg-orange-100 text-orange-800 border-orange-200",
  Transport: "bg-blue-100 text-blue-800 border-blue-200",
  Groceries: "bg-green-100 text-green-800 border-green-200",
  Bills: "bg-red-100 text-red-800 border-red-200",
  Other: "bg-gray-100 text-gray-800 border-gray-200",
}

export default function ExpenseList({ expenses, onDelete }: ExpenseListProps) {
  const [filterCategory, setFilterCategory] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("newest")

  // Filter expenses by category
  const filteredExpenses = expenses.filter((expense) => filterCategory === "all" || expense.category === filterCategory)

  // Sort expenses
  const sortedExpenses = [...filteredExpenses].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return b.timestamp - a.timestamp
      case "oldest":
        return a.timestamp - b.timestamp
      case "highest":
        return b.amount - a.amount
      case "lowest":
        return a.amount - b.amount
      default:
        return b.timestamp - a.timestamp
    }
  })

  const handleDelete = (id: string, amount: number, category: string) => {
    if (confirm(`Are you sure you want to delete this ₹${amount.toLocaleString("en-IN")} ${category} expense?`)) {
      onDelete(id)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return "Today"
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday"
    } else {
      return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
      })
    }
  }

  if (expenses.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
            <IndianRupee className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No expenses yet</h3>
          <p className="text-muted-foreground text-pretty">
            Start tracking your expenses by adding your first transaction above.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Recent Expenses</CardTitle>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {filteredExpenses.length} of {expenses.length}
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-3 pt-2">
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="Food">Food</SelectItem>
              <SelectItem value="Transport">Transport</SelectItem>
              <SelectItem value="Groceries">Groceries</SelectItem>
              <SelectItem value="Bills">Bills</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="oldest">Oldest</SelectItem>
              <SelectItem value="highest">Highest</SelectItem>
              <SelectItem value="lowest">Lowest</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {sortedExpenses.map((expense) => (
          <div
            key={expense.id}
            className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <Badge variant="outline" className={categoryColors[expense.category as keyof typeof categoryColors]}>
                  {expense.category}
                </Badge>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Calendar className="w-3 h-3" />
                  {formatDate(expense.date)}
                </div>
              </div>

              <div className="flex items-center gap-2 mb-1">
                <IndianRupee className="w-4 h-4 text-primary" />
                <span className="font-semibold text-lg">{expense.amount.toLocaleString("en-IN")}</span>
              </div>

              {expense.note && (
                <div className="flex items-start gap-2 mt-2">
                  <StickyNote className="w-3 h-3 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-muted-foreground line-clamp-2">{expense.note}</p>
                </div>
              )}
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDelete(expense.id, expense.amount, expense.category)}
              className="text-destructive hover:text-destructive hover:bg-destructive/10 ml-4"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
