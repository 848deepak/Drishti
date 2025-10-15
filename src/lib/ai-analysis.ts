import axios from 'axios'
import crypto from 'crypto'

// Types for AI analysis results
export interface AnalysisResult {
  risk_score: number
  severity: 'low' | 'medium' | 'high' | 'critical'
  confidence: number
  explanation: string
  mitigation_steps: string[]
  detected_threats: string[]
  metadata: any
}

export interface HoneytrapAnalysis extends AnalysisResult {
  emotional_manipulation_score: number
  espionage_indicators: string[]
  social_engineering_techniques: string[]
}

export interface PhishingAnalysis extends AnalysisResult {
  url_risk_score: number
  domain_reputation: number
  suspicious_features: string[]
  redirect_chain: string[]
}

export interface MalwareAnalysis extends AnalysisResult {
  file_type: string
  file_size: number
  hash_analysis: {
    sha256: string
    md5: string
    known_malware: boolean
    threat_family?: string
  }
  static_analysis: any
}

// Hugging Face API configuration
const HUGGINGFACE_API_URL = 'https://api-inference.huggingface.co/models'
const HUGGINGFACE_API_KEY = process.env.HUGGINGFACE_API_KEY

// Threat intelligence APIs
const VIRUSTOTAL_API_KEY = process.env.VIRUSTOTAL_API_KEY
const MALWAREDOMAINLIST_API_KEY = process.env.MALWAREDOMAINLIST_API_KEY

// Honeytrap detection using Hugging Face models
export async function analyzeHoneytrap(text: string): Promise<HoneytrapAnalysis> {
  try {
    // Use DistilBERT for sentiment and emotional analysis
    const response = await axios.post(
      `${HUGGINGFACE_API_URL}/distilbert-base-uncased-finetuned-sst-2-english`,
      { inputs: text },
      {
        headers: {
          'Authorization': `Bearer ${HUGGINGFACE_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    )

    const sentiment = response.data[0]
    const emotionalScore = sentiment.score

    // Analyze for social engineering patterns
    const socialEngineeringPatterns = [
      /urgent|asap|immediately|right now/gi,
      /confidential|secret|classified/gi,
      /click here|download now|verify account/gi,
      /suspended|locked|expired/gi,
      /free money|win|prize|lottery/gi
    ]

    const detectedPatterns = socialEngineeringPatterns
      .filter(pattern => pattern.test(text))
      .map(pattern => pattern.source)

    // Calculate risk score based on sentiment and patterns
    let riskScore = 0.1 // Base risk
    if (emotionalScore > 0.8) riskScore += 0.3
    if (detectedPatterns.length > 0) riskScore += 0.2 * detectedPatterns.length
    if (text.length > 500) riskScore += 0.1 // Longer messages might be more manipulative

    riskScore = Math.min(riskScore, 1.0)

    // Determine severity
    let severity: 'low' | 'medium' | 'high' | 'critical' = 'low'
    if (riskScore > 0.8) severity = 'critical'
    else if (riskScore > 0.6) severity = 'high'
    else if (riskScore > 0.4) severity = 'medium'

    return {
      risk_score: riskScore,
      severity,
      confidence: 0.85,
      explanation: `Detected ${detectedPatterns.length} social engineering patterns with ${(emotionalScore * 100).toFixed(1)}% emotional intensity`,
      mitigation_steps: [
        'Do not respond to suspicious messages',
        'Verify sender identity through official channels',
        'Report to security team if message contains sensitive information requests',
        'Delete message and block sender if confirmed malicious'
      ],
      detected_threats: detectedPatterns,
      metadata: {
        sentiment_score: emotionalScore,
        text_length: text.length,
        pattern_count: detectedPatterns.length
      },
      emotional_manipulation_score: emotionalScore,
      espionage_indicators: detectedPatterns.filter(p => /confidential|secret|classified/gi.test(p)),
      social_engineering_techniques: detectedPatterns
    }
  } catch (error) {
    console.error('Error analyzing honeytrap:', error)
    return {
      risk_score: 0.5,
      severity: 'medium',
      confidence: 0.3,
      explanation: 'Analysis failed - manual review recommended',
      mitigation_steps: ['Manual review required'],
      detected_threats: [],
      metadata: { error: error instanceof Error ? error.message : 'Unknown error' },
      emotional_manipulation_score: 0,
      espionage_indicators: [],
      social_engineering_techniques: []
    }
  }
}

// Phishing detection using URL analysis
export async function analyzePhishing(url: string): Promise<PhishingAnalysis> {
  try {
    const urlObj = new URL(url)
    const domain = urlObj.hostname

    // Check against known phishing databases
    const [virustotalResult, domainReputation] = await Promise.all([
      checkVirusTotal(url),
      checkDomainReputation(domain)
    ])

    // Analyze URL structure for suspicious patterns
    const suspiciousFeatures = analyzeUrlStructure(url)
    
    // Calculate risk score
    let riskScore = 0.1 // Base risk
    
    if (virustotalResult.malicious > 0) riskScore += 0.4
    if (domainReputation < 0.3) riskScore += 0.3
    if (suspiciousFeatures.length > 0) riskScore += 0.2 * suspiciousFeatures.length
    
    riskScore = Math.min(riskScore, 1.0)

    // Determine severity
    let severity: 'low' | 'medium' | 'high' | 'critical' = 'low'
    if (riskScore > 0.8) severity = 'critical'
    else if (riskScore > 0.6) severity = 'high'
    else if (riskScore > 0.4) severity = 'medium'

    return {
      risk_score: riskScore,
      severity,
      confidence: 0.9,
      explanation: `URL analysis detected ${suspiciousFeatures.length} suspicious features with ${virustotalResult.malicious} malicious detections`,
      mitigation_steps: [
        'Do not click on suspicious URLs',
        'Verify website authenticity through official channels',
        'Use browser security extensions',
        'Report phishing attempts to security team'
      ],
      detected_threats: suspiciousFeatures,
      metadata: {
        domain,
        virustotal_result: virustotalResult,
        domain_reputation: domainReputation
      },
      url_risk_score: riskScore,
      domain_reputation: domainReputation,
      suspicious_features: suspiciousFeatures,
      redirect_chain: await analyzeRedirectChain(url)
    }
  } catch (error) {
    console.error('Error analyzing phishing URL:', error)
    return {
      risk_score: 0.5,
      severity: 'medium',
      confidence: 0.3,
      explanation: 'URL analysis failed - manual review recommended',
      mitigation_steps: ['Manual review required'],
      detected_threats: [],
      metadata: { error: error instanceof Error ? error.message : 'Unknown error' },
      url_risk_score: 0.5,
      domain_reputation: 0.5,
      suspicious_features: [],
      redirect_chain: []
    }
  }
}

// Malware detection using file hash analysis
export async function analyzeMalware(fileBuffer: Buffer, filename: string): Promise<MalwareAnalysis> {
  try {
    // Calculate file hashes
    const sha256 = crypto.createHash('sha256').update(fileBuffer).digest('hex')
    const md5 = crypto.createHash('md5').update(fileBuffer).digest('hex')
    
    // Check against malware databases
    const [virustotalResult, malwareBazaarResult] = await Promise.all([
      checkVirusTotalHash(sha256),
      checkMalwareBazaar(sha256)
    ])

    // Analyze file type and structure
    const fileType = getFileType(filename, fileBuffer)
    const staticAnalysis = performStaticAnalysis(fileBuffer, fileType)

    // Calculate risk score
    let riskScore = 0.1 // Base risk
    
    if (virustotalResult.malicious > 0) riskScore += 0.5
    if (malwareBazaarResult.is_malware) riskScore += 0.4
    if (staticAnalysis.suspicious_features.length > 0) riskScore += 0.2 * staticAnalysis.suspicious_features.length
    
    riskScore = Math.min(riskScore, 1.0)

    // Determine severity
    let severity: 'low' | 'medium' | 'high' | 'critical' = 'low'
    if (riskScore > 0.8) severity = 'critical'
    else if (riskScore > 0.6) severity = 'high'
    else if (riskScore > 0.4) severity = 'medium'

    return {
      risk_score: riskScore,
      severity,
      confidence: 0.95,
      explanation: `File analysis detected ${staticAnalysis.suspicious_features.length} suspicious features with ${virustotalResult.malicious} malicious detections`,
      mitigation_steps: [
        'Do not execute suspicious files',
        'Scan with updated antivirus software',
        'Isolate file in sandbox environment',
        'Report to security team immediately'
      ],
      detected_threats: staticAnalysis.suspicious_features,
      metadata: {
        filename,
        file_size: fileBuffer.length,
        virustotal_result: virustotalResult,
        malware_bazaar_result: malwareBazaarResult
      },
      file_type: fileType,
      file_size: fileBuffer.length,
      hash_analysis: {
        sha256,
        md5,
        known_malware: virustotalResult.malicious > 0 || malwareBazaarResult.is_malware,
        threat_family: malwareBazaarResult.threat_family
      },
      static_analysis: staticAnalysis
    }
  } catch (error) {
    console.error('Error analyzing malware:', error)
    return {
      risk_score: 0.5,
      severity: 'medium',
      confidence: 0.3,
      explanation: 'File analysis failed - manual review recommended',
      mitigation_steps: ['Manual review required'],
      detected_threats: [],
      metadata: { error: error instanceof Error ? error.message : 'Unknown error' },
      file_type: 'unknown',
      file_size: fileBuffer.length,
      hash_analysis: {
        sha256: crypto.createHash('sha256').update(fileBuffer).digest('hex'),
        md5: crypto.createHash('md5').update(fileBuffer).digest('hex'),
        known_malware: false
      },
      static_analysis: { suspicious_features: [] }
    }
  }
}

// Helper functions
async function checkVirusTotal(url: string): Promise<{ malicious: number; total: number }> {
  try {
    const response = await axios.get(`https://www.virustotal.com/vtapi/v2/url/report`, {
      params: {
        apikey: VIRUSTOTAL_API_KEY,
        resource: url
      }
    })
    
    return {
      malicious: response.data.positives || 0,
      total: response.data.total || 0
    }
  } catch (error) {
    return { malicious: 0, total: 0 }
  }
}

async function checkVirusTotalHash(hash: string): Promise<{ malicious: number; total: number }> {
  try {
    const response = await axios.get(`https://www.virustotal.com/vtapi/v2/file/report`, {
      params: {
        apikey: VIRUSTOTAL_API_KEY,
        resource: hash
      }
    })
    
    return {
      malicious: response.data.positives || 0,
      total: response.data.total || 0
    }
  } catch (error) {
    return { malicious: 0, total: 0 }
  }
}

async function checkDomainReputation(domain: string): Promise<number> {
  try {
    // Simple domain reputation check (in production, use more sophisticated methods)
    const suspiciousDomains = [
      'bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'ow.ly'
    ]
    
    if (suspiciousDomains.some(d => domain.includes(d))) {
      return 0.3
    }
    
    return 0.8 // Default good reputation
  } catch (error) {
    return 0.5
  }
}

async function checkMalwareBazaar(hash: string): Promise<{ is_malware: boolean; threat_family?: string }> {
  try {
    const response = await axios.get(`https://mb-api.abuse.ch/api/v1/`, {
      params: {
        query: 'get_info',
        hash: hash
      }
    })
    
    return {
      is_malware: response.data.query_status === 'ok',
      threat_family: response.data.data?.[0]?.signature
    }
  } catch (error) {
    return { is_malware: false }
  }
}

function analyzeUrlStructure(url: string): string[] {
  const suspiciousFeatures: string[] = []
  
  try {
    const urlObj = new URL(url)
    
    // Check for suspicious patterns
    if (urlObj.hostname.includes('bit.ly') || urlObj.hostname.includes('tinyurl')) {
      suspiciousFeatures.push('URL shortener detected')
    }
    
    if (urlObj.hostname.includes('typo') || urlObj.hostname.includes('misspell')) {
      suspiciousFeatures.push('Potential typosquatting')
    }
    
    if (urlObj.pathname.includes('login') || urlObj.pathname.includes('signin')) {
      suspiciousFeatures.push('Login page detected')
    }
    
    if (urlObj.searchParams.has('utm_source') || urlObj.searchParams.has('ref')) {
      suspiciousFeatures.push('Tracking parameters detected')
    }
    
    // Check for IP address instead of domain
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/
    if (ipRegex.test(urlObj.hostname)) {
      suspiciousFeatures.push('IP address instead of domain')
    }
    
  } catch (error) {
    suspiciousFeatures.push('Invalid URL format')
  }
  
  return suspiciousFeatures
}

async function analyzeRedirectChain(url: string): Promise<string[]> {
  try {
    const response = await axios.head(url, { 
      maxRedirects: 5,
      timeout: 5000 
    })
    
    return [url, response.request.res.responseUrl].filter(Boolean)
  } catch (error) {
    return [url]
  }
}

function getFileType(filename: string, buffer: Buffer): string {
  const extension = filename.split('.').pop()?.toLowerCase()
  
  // Check file signatures
  const signatures = {
    'pdf': [0x25, 0x50, 0x44, 0x46],
    'exe': [0x4D, 0x5A],
    'zip': [0x50, 0x4B, 0x03, 0x04],
    'doc': [0xD0, 0xCF, 0x11, 0xE0],
    'jpg': [0xFF, 0xD8, 0xFF],
    'png': [0x89, 0x50, 0x4E, 0x47]
  }
  
  for (const [type, sig] of Object.entries(signatures)) {
    if (buffer.length >= sig.length && sig.every((byte, i) => buffer[i] === byte)) {
      return type
    }
  }
  
  return extension || 'unknown'
}

function performStaticAnalysis(buffer: Buffer, fileType: string): { suspicious_features: string[] } {
  const suspiciousFeatures: string[] = []
  
  // Basic static analysis based on file type
  if (fileType === 'exe') {
    suspiciousFeatures.push('Executable file detected')
  }
  
  if (fileType === 'zip' || fileType === 'rar') {
    suspiciousFeatures.push('Archive file detected')
  }
  
  // Check for embedded scripts
  const scriptPatterns = [
    /javascript:/gi,
    /vbscript:/gi,
    /<script/gi,
    /eval\(/gi
  ]
  
  const content = buffer.toString('utf8', 0, Math.min(buffer.length, 10000))
  scriptPatterns.forEach(pattern => {
    if (pattern.test(content)) {
      suspiciousFeatures.push('Embedded script detected')
    }
  })
  
  // Check file size
  if (buffer.length > 50 * 1024 * 1024) { // 50MB
    suspiciousFeatures.push('Large file size')
  }
  
  return { suspicious_features: suspiciousFeatures }
}
