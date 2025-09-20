"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LogOut, Plus, IndianRupee } from "lucide-react"
import ExpenseForm from "@/components/expense-form"
import ExpenseList from "@/components/expense-list"
import ExpenseChart from "@/components/expense-chart"
import ExpenseWarning from "@/components/expense-warning"

// Define the Expense interface
export interface Expense {
  id: string
  date: string
  amount: number
  category: string
  note: string
  timestamp: number
}

interface ExpenseTrackerProps {
  userPhone: string
  onLogout: () => void
}

export default function ExpenseTracker({ userPhone, onLogout }: ExpenseTrackerProps) {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [showForm, setShowForm] = useState(false)

  // Load expenses from localStorage on component mount
  useEffect(() => {
    const savedExpenses = localStorage.getItem(`expenses_${userPhone}`)
    if (savedExpenses) {
      setExpenses(JSON.parse(savedExpenses))
    }
  }, [userPhone])

  // Save expenses to localStorage whenever expenses change
  useEffect(() => {
    localStorage.setItem(`expenses_${userPhone}`, JSON.stringify(expenses))
  }, [expenses, userPhone])

  // Add new expense
  const addExpense = (expenseData: Omit<Expense, "id" | "timestamp">) => {
    const newExpense: Expense = {
      ...expenseData,
      id: Date.now().toString(),
      timestamp: Date.now(),
    }
    setExpenses((prev) => [newExpense, ...prev])
    setShowForm(false)
  }

  // Delete expense
  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id))
  }

  // Calculate total expenses
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0)

  // Calculate current month expenses for warning system
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const currentMonthExpenses = expenses
    .filter((expense) => {
      const expenseDate = new Date(expense.date)
      return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear
    })
    .reduce((sum, expense) => sum + expense.amount, 0)

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-balance">Expense Tracker</h1>
            <p className="text-sm text-muted-foreground">Welcome, {userPhone}</p>
          </div>
          <Button variant="outline" onClick={onLogout} size="sm">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        {/* Warning System */}
        <ExpenseWarning currentMonthExpenses={currentMonthExpenses} />

        {/* Total Expenses Summary */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Total Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <IndianRupee className="w-6 h-6 text-primary" />
              <span className="text-3xl font-bold text-primary">{totalExpenses.toLocaleString("en-IN")}</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {expenses.length} transaction{expenses.length !== 1 ? "s" : ""} recorded
            </p>
          </CardContent>
        </Card>

        {/* Add Expense Button */}
        <div className="flex justify-center">
          <Button onClick={() => setShowForm(true)} className="w-full max-w-sm" size="lg">
            <Plus className="w-5 h-5 mr-2" />
            Add New Expense
          </Button>
        </div>

        {/* Expense Form Modal */}
        {showForm && <ExpenseForm onSubmit={addExpense} onCancel={() => setShowForm(false)} />}

        {/* Charts */}
        {expenses.length > 0 && <ExpenseChart expenses={expenses} />}

        {/* Expense List */}
        <ExpenseList expenses={expenses} onDelete={deleteExpense} />
      </div>
    </div>
  )
}
