import { NextRequest, NextResponse } from 'next/server'

interface SendReportRequest {
  email: string
  analysisId: string
  url: string
  riskLevel: string
  riskScore: number
  summary: string
}

interface MailryEmailRequest {
  emailId: string
  to: string
  subject: string
  htmlBody: string
  plainBody: string
}

export async function POST(request: NextRequest) {
  try {
    const { email, analysisId, url, riskLevel, riskScore, summary }: SendReportRequest = await request.json()
    
    if (!email || !analysisId || !url) {
      return NextResponse.json({ 
        error: 'Missing required fields: email, analysisId, url' 
      }, { status: 400 })
    }

    if (!process.env.MAILRY_API_KEY) {
      throw new Error('MAILRY_API_KEY environment variable is not set')
    }

    // Get email ID from environment (you need to set this)
    const senderEmailId = process.env.MAILRY_SENDER_EMAIL_ID
    if (!senderEmailId) {
      throw new Error('MAILRY_SENDER_EMAIL_ID environment variable is not set')
    }

    console.log(`[EMAIL-REPORT] 📧 Sending report to: ${email}`)
    console.log(`[EMAIL-REPORT] 🔗 Analysis URL: ${url}`)

    // Create email content
    const emailSubject = `🚨 CyberDetector Report - ${riskLevel.toUpperCase()} Risk Website`
    
    const htmlBody = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CyberDetector Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            line-height: 1.6; 
            color: #2c3e50; 
            background: #f8f9fa;
        }
        
        .email-container { 
            max-width: 650px; 
            margin: 0 auto; 
            background: white;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }
        
        .header { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
            color: white; 
            padding: 40px 30px; 
            text-align: center; 
            position: relative;
        }
        
        .header::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="50" cy="50" r="1" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
            opacity: 0.3;
        }
        
        .header h1 { 
            font-size: 2.5em; 
            margin-bottom: 10px; 
            position: relative;
            z-index: 1;
        }
        
        .header p { 
            font-size: 1.2em; 
            opacity: 0.9;
            position: relative;
            z-index: 1;
        }
        
        .content { 
            padding: 40px 30px; 
            background: white;
        }
        
        .section-title {
            font-size: 1.5em;
            color: #2c3e50;
            margin-bottom: 25px;
            padding-bottom: 10px;
            border-bottom: 3px solid #667eea;
            position: relative;
        }
        
        .section-title::after {
            content: '';
            position: absolute;
            bottom: -3px;
            left: 0;
            width: 60px;
            height: 3px;
            background: #764ba2;
        }
        
        .risk-badge { 
            display: inline-block; 
            padding: 12px 24px; 
            border-radius: 25px; 
            font-weight: bold; 
            text-transform: uppercase;
            font-size: 0.9em;
            letter-spacing: 1px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        }
        
        .risk-critical { background: linear-gradient(135deg, #ff4444, #cc0000); color: white; }
        .risk-high { background: linear-gradient(135deg, #ff8800, #ff6600); color: white; }
        .risk-medium { background: linear-gradient(135deg, #ffaa00, #ff8800); color: white; }
        .risk-low { background: linear-gradient(135deg, #00C851, #00a847); color: white; }
        
        .metrics-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin: 25px 0;
        }
        
        .metric { 
            background: linear-gradient(135deg, #f8f9fa, #e9ecef); 
            padding: 20px; 
            border-radius: 12px; 
            border-left: 5px solid #667eea;
            transition: transform 0.2s ease;
            box-shadow: 0 2px 10px rgba(0,0,0,0.05);
        }
        
        .metric:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }
        
        .metric-label { 
            font-weight: 600; 
            color: #667eea; 
            margin-bottom: 8px;
            font-size: 0.9em;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        
        .metric-value {
            font-size: 1.1em;
            color: #2c3e50;
            font-weight: 500;
        }
        
        .summary-box {
            background: linear-gradient(135deg, #e3f2fd, #bbdefb);
            padding: 25px;
            border-radius: 12px;
            margin: 25px 0;
            border-left: 5px solid #2196f3;
        }
        
        .summary-title {
            font-weight: 600;
            color: #1976d2;
            margin-bottom: 15px;
            font-size: 1.1em;
        }
        
        .summary-text {
            color: #1565c0;
            line-height: 1.7;
        }
        
        .cta-section {
            text-align: center;
            margin: 35px 0;
            padding: 30px;
            background: linear-gradient(135deg, #f8f9fa, #e9ecef);
            border-radius: 16px;
        }
        
        .cta-button { 
            display: inline-block; 
            padding: 16px 32px; 
            background: linear-gradient(135deg, #667eea, #764ba2); 
            color: white; 
            text-decoration: none; 
            border-radius: 30px; 
            font-weight: 600;
            font-size: 1.1em;
            transition: all 0.3s ease;
            box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
        }
        
        .cta-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(102, 126, 234, 0.6);
        }
        
        .disclaimer {
            background: linear-gradient(135deg, #fff3e0, #ffe0b2);
            padding: 20px;
            border-radius: 12px;
            margin: 25px 0;
            border-left: 5px solid #ff9800;
        }
        
        .disclaimer-title {
            font-weight: 600;
            color: #f57c00;
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .disclaimer-text {
            color: #ef6c00;
            font-size: 0.95em;
            line-height: 1.6;
        }
        
        .footer { 
            text-align: center; 
            margin-top: 40px; 
            color: #7f8c8d; 
            font-size: 0.9em;
            padding: 30px;
            background: linear-gradient(135deg, #f8f9fa, #e9ecef);
            border-top: 1px solid #dee2e6;
        }
        
        .footer-logo {
            font-size: 1.2em;
            font-weight: 600;
            color: #667eea;
            margin-bottom: 10px;
        }
        
        .footer-text {
            color: #95a5a6;
            line-height: 1.5;
        }
        
        @media (max-width: 600px) {
            .metrics-grid {
                grid-template-columns: 1fr;
            }
            
            .header, .content {
                padding: 25px 20px;
            }
            
            .header h1 {
                font-size: 2em;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header">
            <h1>🛡️ CyberDetector ID</h1>
            <p>Advanced Website Security Analysis Report</p>
        </div>
        
        <div class="content">
            <h2 class="section-title">🔍 Analysis Results</h2>
            
            <div class="metrics-grid">
                <div class="metric">
                    <div class="metric-label">🌐 Website URL</div>
                    <div class="metric-value">${url}</div>
                </div>
                
                <div class="metric">
                    <div class="metric-label">⚠️ Risk Level</div>
                    <div class="metric-value">
                        <span class="risk-badge risk-${riskLevel.toLowerCase()}">${riskLevel.toUpperCase()}</span>
                    </div>
                </div>
                
                <div class="metric">
                    <div class="metric-label">📊 Risk Score</div>
                    <div class="metric-value">${riskScore}/100</div>
                </div>
                
                <div class="metric">
                    <div class="metric-label">🆔 Report ID</div>
                    <div class="metric-value">${analysisId}</div>
                </div>
            </div>
            
            <div class="summary-box">
                <div class="summary-title">📋 Analysis Summary</div>
                <div class="summary-text">${summary}</div>
            </div>
            
            <div class="metric">
                <div class="metric-label">⏰ Generated Time</div>
                <div class="metric-value">${new Date().toLocaleString('id-ID', { 
                    timeZone: 'Asia/Jakarta',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                })} WIB</div>
            </div>
            
            <div class="cta-section">
                <h3 style="margin-bottom: 20px; color: #2c3e50;">📖 View Complete Report</h3>
                <p style="margin-bottom: 25px; color: #7f8c8d;">Get detailed analysis including threats, security analysis, technical information, and performance metrics.</p>
                <a href="http://localhost:3000/report/${analysisId}" class="cta-button">🔍 View Full Report</a>
            </div>
            
            <div class="disclaimer">
                <div class="disclaimer-title">
                    <span>⚠️</span>
                    <span>Important Disclaimer</span>
                </div>
                <div class="disclaimer-text">
                    This report is generated by CyberDetector ID using advanced AI analysis. 
                    Please verify the information independently before taking any action. 
                    The analysis is based on automated scanning and may not capture all security aspects.
                </div>
            </div>
        </div>
        
        <div class="footer">
            <div class="footer-logo">🛡️ CyberDetector ID</div>
            <div class="footer-text">
                Advanced Website Security Analysis Platform<br>
                Powered by AI & Machine Learning<br>
                <strong>Report generated automatically - Do not reply to this email</strong>
            </div>
        </div>
    </div>
</body>
</html>
    `

    const plainBody = `
🛡️ CyberDetector ID - Advanced Website Security Analysis Report
================================================================

🔍 ANALYSIS RESULTS
===================

🌐 Website URL: ${url}
⚠️ Risk Level: ${riskLevel.toUpperCase()}
📊 Risk Score: ${riskScore}/100
🆔 Report ID: ${analysisId}
⏰ Generated: ${new Date().toLocaleString('id-ID', { 
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
})} WIB

📋 ANALYSIS SUMMARY
==================
${summary}

📖 VIEW COMPLETE REPORT
=======================
Get detailed analysis including threats, security analysis, technical information, and performance metrics.

🔗 Full Report: http://localhost:3000/report/${analysisId}

⚠️ IMPORTANT DISCLAIMER
======================
This report is generated by CyberDetector ID using advanced AI analysis. 
Please verify the information independently before taking any action. 
The analysis is based on automated scanning and may not capture all security aspects.

================================================================
🛡️ CyberDetector ID
Advanced Website Security Analysis Platform
Powered by AI & Machine Learning

Report generated automatically - Do not reply to this email
================================================================
    `

    const mailryRequest: MailryEmailRequest = {
      emailId: senderEmailId,
      to: email,
      subject: emailSubject,
      htmlBody: htmlBody,
      plainBody: plainBody
    }

    console.log(`[EMAIL-REPORT] 📤 Sending via Mailry API...`)

    const mailryResponse = await fetch(`${process.env.MAILRY_BASE_URL}/ext/inbox/send`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.MAILRY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        emailId: senderEmailId,
        to: email,
        subject: emailSubject,
        htmlBody: htmlBody,
        plainBody: plainBody
      })
    })

    if (!mailryResponse.ok) {
      const errorText = await mailryResponse.text()
      console.error(`[EMAIL-REPORT] ❌ Mailry API error:`, errorText)
      throw new Error(`Failed to send email: ${mailryResponse.status} ${mailryResponse.statusText}`)
    }

    const mailryResult = await mailryResponse.json()
            console.log(`[EMAIL-REPORT] Email sent successfully via Mailry`)

    return NextResponse.json({
      success: true,
      message: 'Email report sent successfully',
      email: email,
      analysisId: analysisId,
      mailryResponse: mailryResult,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('[EMAIL-REPORT] Failed to send email report:', error)
    return NextResponse.json({ 
      error: 'Failed to send email report',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
} 