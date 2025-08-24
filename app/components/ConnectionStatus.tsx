"use client"

import { useState, useEffect } from "react"
import { CheckCircle, XCircle, RefreshCw, Database } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function ConnectionStatus() {
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'failed'>('checking')
  const [lastCheck, setLastCheck] = useState<Date>(new Date())

  const checkConnection = async () => {
    setConnectionStatus('checking')
    try {
      const response = await fetch('/api/test-connection')
      if (response.ok) {
        setConnectionStatus('connected')
      } else {
        setConnectionStatus('failed')
      }
    } catch {
      setConnectionStatus('failed')
    }
    setLastCheck(new Date())
  }

  useEffect(() => {
    checkConnection()
  }, [])

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'checking':
        return <RefreshCw className="w-5 h-5 animate-spin text-accent-warning" />
      case 'connected':
        return <CheckCircle className="w-5 h-5 text-accent-success" />
      case 'failed':
        return <XCircle className="w-5 h-5 text-accent-danger" />
    }
  }

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'checking':
        return 'Checking connection...'
      case 'connected':
        return 'Database connected'
      case 'failed':
        return 'Database connection failed'
    }
  }

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'checking':
        return 'text-accent-warning'
      case 'connected':
        return 'text-accent-success'
      case 'failed':
        return 'text-accent-danger'
    }
  }

  if (connectionStatus === 'connected') {
    return null
  }

  return (
    <Card className="theme-card border-accent-warning">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-theme">
          <Database className="w-5 h-5 accent-warning" />
          Database Connection Status
        </CardTitle>
        <CardDescription className="text-theme-secondary">
          {connectionStatus === 'checking' 
            ? 'Verifying MongoDB connection...'
            : connectionStatus === 'failed'
            ? 'Unable to connect to MongoDB Atlas'
            : 'Connection status'
          }
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <span className={`font-medium ${getStatusColor()}`}>
            {getStatusText()}
          </span>
        </div>

        {connectionStatus === 'failed' && (
          <div className="space-y-3">
            <div className="text-sm text-theme-secondary bg-theme-surface p-3 rounded-lg border border-theme">
              <p className="font-medium mb-2">Possible Issues:</p>
              <ul className="space-y-1 text-xs">
                <li>• Network connectivity problems</li>
                <li>• MongoDB Atlas cluster down</li>
                <li>• Firewall blocking connection</li>
                <li>• Invalid connection string</li>
              </ul>
            </div>
            
            <div className="flex gap-2">
              <Button onClick={checkConnection} size="sm">
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry Connection
              </Button>
              <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
                Reload Page
              </Button>
            </div>
          </div>
        )}

        <div className="text-xs text-theme-secondary">
          Last checked: {lastCheck.toLocaleTimeString()}
        </div>
      </CardContent>
    </Card>
  )
} 