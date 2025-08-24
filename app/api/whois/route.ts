import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const domain = searchParams.get('domain')

    if (!domain) {
      return NextResponse.json({ error: 'Domain parameter is required' }, { status: 400 })
    }

    const whoisApiKey = process.env.WHOIS_API
    console.log(`[WHOIS] 🔍 WHOIS API key check: ${whoisApiKey ? 'Found' : 'Not found'}`)
    
    if (!whoisApiKey) {
      console.log(`[WHOIS] ❌ WHOIS API key not configured`)
      return NextResponse.json({ error: 'WHOIS API key not configured' }, { status: 500 })
    }

          console.log(`[WHOIS] Fetching WHOIS data for domain: ${domain}`)
    console.log(`[WHOIS] Using API key: ${whoisApiKey.substring(0, 8)}...`)

    const response = await fetch(`https://api.apilayer.com/whois/query?domain=${domain}`, {
      method: 'GET',
      headers: {
        'apikey': whoisApiKey
      }
    })

          console.log(`[WHOIS] Response status: ${response.status}`)

    if (!response.ok) {
      const errorText = await response.text()
      console.log(`[WHOIS] ❌ WHOIS API request failed: ${response.status} - ${errorText}`)
      throw new Error(`WHOIS API request failed: ${response.status}`)
    }

    const data = await response.json()
            console.log(`[WHOIS] WHOIS response data:`, JSON.stringify(data, null, 2))
    
    if (data.result) {
              console.log(`[WHOIS] WHOIS data successfully fetched for ${domain}`)
      return NextResponse.json({
        success: true,
        data: data.result
      })
    } else {
      console.log(`[WHOIS] No WHOIS data found for ${domain}`)
      return NextResponse.json({
        success: false,
        error: 'No WHOIS data found'
      }, { status: 404 })
    }

  } catch (error) {
          console.error('[WHOIS] WHOIS API Error:', error)
    return NextResponse.json({
      error: 'Failed to fetch WHOIS information',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
} 