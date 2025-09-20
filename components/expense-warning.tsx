"use client"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { AlertTriangle, CheckCircle, TrendingUp } from "lucide-react"

interface ExpenseWarningProps {
  currentMonthExpenses: number
}

const MONTHLY_LIMIT = 7000 // ₹7000 monthly limit

export default function ExpenseWarning({ currentMonthExpenses }: ExpenseWarningProps) {
  const percentage = (currentMonthExpenses / MONTHLY_LIMIT) * 100
  const remaining = MONTHLY_LIMIT - currentMonthExpenses

  // Get current month name
  const currentMonth = new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })

  // Determine warning level
  const getWarningLevel = () => {
    if (percentage >= 100) return "exceeded"
    if (percentage >= 80) return "critical"
    if (percentage >= 60) return "warning"
    return "safe"
  }

  const warningLevel = getWarningLevel()

  // Don't show anything if no expenses this month
  if (currentMonthExpenses === 0) {
    return null
  }

  const getAlertVariant = () => {
    switch (warningLevel) {
      case "exceeded":
      case "critical":
        return "destructive"
      case "warning":
        return "default"
      default:
        return "default"
    }
  }

  const getIcon = () => {
    switch (warningLevel) {
      case "exceeded":
      case "critical":
        return <AlertTriangle className="w-5 h-5" />
      case "warning":
        return <TrendingUp className="w-5 h-5" />
      default:
        return <CheckCircle className="w-5 h-5" />
    }
  }

  const getMessage = () => {
    switch (warningLevel) {
      case "exceeded":
        return {
          title: "Monthly Budget Exceeded!",
          description: `You've spent ₹${currentMonthExpenses.toLocaleString("en-IN")} this month, which is ₹${Math.abs(remaining).toLocaleString("en-IN")} over your ₹${MONTHLY_LIMIT.toLocaleString("en-IN")} budget. Consider reviewing your expenses.`,
        }
      case "critical":
        return {
          title: "Approaching Budget Limit",
          description: `You've used ${percentage.toFixed(0)}% of your monthly budget. Only ₹${remaining.toLocaleString("en-IN")} remaining for ${currentMonth}.`,
        }
      case "warning":
        return {
          title: "Budget Alert",
          description: `You've spent ${percentage.toFixed(0)}% of your monthly budget. ₹${remaining.toLocaleString("en-IN")} remaining for ${currentMonth}.`,
        }
      default:
        return {
          title: "Budget on Track",
          description: `You've spent ₹${currentMonthExpenses.toLocaleString("en-IN")} (${percentage.toFixed(0)}%) of your ₹${MONTHLY_LIMIT.toLocaleString("en-IN")} monthly budget.`,
        }
    }
  }

  const message = getMessage()

  return (
    <Alert variant={getAlertVariant()} className={warningLevel === "safe" ? "border-green-200 bg-green-50" : ""}>
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 ${
            warningLevel === "safe"
              ? "text-green-600"
              : warningLevel === "exceeded" || warningLevel === "critical"
                ? "text-destructive"
                : "text-orange-600"
          }`}
        >
          {getIcon()}
        </div>
        <div className="flex-1 space-y-3">
          <div>
            <h4 className="font-semibold text-sm">{message.title}</h4>
            <AlertDescription className="text-pretty">{message.description}</AlertDescription>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>₹{currentMonthExpenses.toLocaleString("en-IN")}</span>
              <span>₹{MONTHLY_LIMIT.toLocaleString("en-IN")}</span>
            </div>
            <Progress
              value={Math.min(percentage, 100)}
              className={`h-2 ${
                warningLevel === "exceeded" || warningLevel === "critical"
                  ? "[&>div]:bg-destructive"
                  : warningLevel === "warning"
                    ? "[&>div]:bg-orange-500"
                    : "[&>div]:bg-green-500"
              }`}
            />
            <div className="text-xs text-center text-muted-foreground">
              {percentage.toFixed(1)}% of monthly budget used
            </div>
          </div>
        </div>
      </div>
    </Alert>
  )
}
