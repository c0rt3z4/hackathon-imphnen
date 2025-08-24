"use client"

import { Component, ReactNode } from "react"
import { AlertTriangle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: { componentStack: string }) {
    console.error("Error caught by boundary:", error, errorInfo)
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-theme text-theme flex items-center justify-center p-6">
          <div className="max-w-md w-full text-center space-y-6">
            <div className="space-y-4">
              <AlertTriangle className="w-16 h-16 text-accent-warning mx-auto" />
              <h1 className="text-2xl font-bold text-theme">Something went wrong</h1>
              <p className="text-theme-secondary">
                {this.state.error?.message || "An unexpected error occurred"}
              </p>
            </div>
            
            <div className="space-y-3">
              <Button onClick={this.handleRetry} className="w-full">
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
              
              <Button 
                variant="outline" 
                onClick={() => window.location.reload()} 
                className="w-full"
              >
                Reload Page
              </Button>
            </div>

            {this.state.error?.message?.includes("MongoDB") && (
              <div className="text-sm text-theme-secondary bg-theme-surface p-4 rounded-lg border border-theme">
                <p className="font-medium mb-2">Database Connection Issue</p>
                <p>This might be a temporary network issue. Please try again in a few moments.</p>
              </div>
            )}
          </div>
        </div>
      )
    }

    return this.props.children
  }
} 