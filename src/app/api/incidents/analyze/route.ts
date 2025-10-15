import { NextRequest, NextResponse } from 'next/server'
import { validateApiAuth, createAuditLog } from '@/lib/auth'
import { analyzeHoneytrap, analyzePhishing, analyzeMalware } from '@/lib/ai-analysis'
import { createServerSupabaseClient } from '@/lib/supabase'
import formidable from 'formidable'
import fs from 'fs'

export async function POST(request: NextRequest) {
  try {
    // Validate authentication
    const user = await validateApiAuth(request)
    
    const supabase = createServerSupabaseClient()
    
    // Parse form data
    const formData = await request.formData()
    const type = formData.get('type') as string
    const content = formData.get('content') as string
    const file = formData.get('file') as File | null
    
    if (!type || (!content && !file)) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    let analysisResult
    let filePath: string | null = null
    let fileHash: string | null = null
    
    // Perform analysis based on type
    switch (type) {
      case 'text':
        if (!content) {
          return NextResponse.json(
            { error: 'Content is required for text analysis' },
            { status: 400 }
          )
        }
        analysisResult = await analyzeHoneytrap(content)
        break
        
      case 'url':
        if (!content) {
          return NextResponse.json(
            { error: 'Content is required for URL analysis' },
            { status: 400 }
          )
        }
        analysisResult = await analyzePhishing(content)
        break
        
      case 'file':
        if (!file) {
          return NextResponse.json(
            { error: 'File is required for file analysis' },
            { status: 400 }
          )
        }
        
        // Upload file to Supabase Storage
        const fileBuffer = Buffer.from(await file.arrayBuffer())
        const fileName = `${Date.now()}-${file.name}`
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('incident-files')
          .upload(fileName, fileBuffer, {
            contentType: file.type,
            upsert: false
          })
        
        if (uploadError) {
          return NextResponse.json(
            { error: 'Failed to upload file' },
            { status: 500 }
          )
        }
        
        filePath = uploadData.path
        
        // Calculate file hash
        const crypto = require('crypto')
        fileHash = crypto.createHash('sha256').update(fileBuffer).digest('hex')
        
        analysisResult = await analyzeMalware(fileBuffer, file.name)
        break
        
      default:
        return NextResponse.json(
          { error: 'Invalid analysis type' },
          { status: 400 }
        )
    }
    
    // Create incident record
    const { data: incident, error: incidentError } = await supabase
      .from('incidents')
      .insert({
        user_id: user.id,
        type: type as 'text' | 'url' | 'file',
        content: content || file?.name || '',
        file_path: filePath,
        file_hash: fileHash,
        risk_score: analysisResult.risk_score,
        severity: analysisResult.severity,
        status: 'analyzing',
        analysis_result: analysisResult
      })
      .select()
      .single()
    
    if (incidentError) {
      return NextResponse.json(
        { error: 'Failed to create incident' },
        { status: 500 }
      )
    }
    
    // Create alert if risk score is high
    if (analysisResult.risk_score > 0.6) {
      await supabase
        .from('alerts')
        .insert({
          incident_id: incident.id,
          user_id: user.id,
          title: `High Risk ${type.charAt(0).toUpperCase() + type.slice(1)} Detected`,
          message: analysisResult.explanation,
          severity: analysisResult.severity,
          mitigation_steps: analysisResult.mitigation_steps
        })
    }
    
    // Update incident status
    await supabase
      .from('incidents')
      .update({ 
        status: 'resolved',
        updated_at: new Date().toISOString()
      })
      .eq('id', incident.id)
    
    // Create audit log
    await createAuditLog(
      'incident_analyzed',
      'incident',
      incident.id,
      {
        type,
        risk_score: analysisResult.risk_score,
        severity: analysisResult.severity
      }
    )
    
    return NextResponse.json({
      success: true,
      incident: {
        id: incident.id,
        type: incident.type,
        risk_score: analysisResult.risk_score,
        severity: analysisResult.severity,
        status: 'resolved',
        analysis_result: analysisResult,
        created_at: incident.created_at
      }
    })
    
  } catch (error) {
    console.error('Error analyzing incident:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
