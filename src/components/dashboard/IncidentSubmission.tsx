"use client"

import { useState } from 'react'
import { useToast } from '@/hooks/use-toast'
import { FileText, Link, Upload, Send, AlertCircle } from 'lucide-react'
import { cn, validateUrl, sanitizeInput } from '@/lib/utils'

type SubmissionType = 'text' | 'url' | 'file'

export default function IncidentSubmission() {
  const [type, setType] = useState<SubmissionType>('text')
  const [content, setContent] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const formData = new FormData()
      formData.append('type', type)
      
      if (type === 'file' && file) {
        formData.append('file', file)
      } else {
        formData.append('content', sanitizeInput(content))
      }

      const response = await fetch('/api/incidents/analyze', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (response.ok) {
        toast({
          title: "Incident Submitted",
          description: `Your ${type} incident has been analyzed successfully.`,
        })
        
        // Reset form
        setContent('')
        setFile(null)
        setType('text')
      } else {
        throw new Error(result.error || 'Failed to submit incident')
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      // Check file size (max 50MB)
      if (selectedFile.size > 50 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select a file smaller than 50MB.",
          variant: "destructive",
        })
        return
      }
      setFile(selectedFile)
    }
  }

  const validateForm = () => {
    if (type === 'file') {
      return file !== null
    } else {
      if (!content.trim()) return false
      if (type === 'url' && !validateUrl(content)) return false
      return true
    }
  }

  const typeOptions = [
    {
      value: 'text' as SubmissionType,
      label: 'Suspicious Text/Message',
      description: 'Submit suspicious messages, emails, or text content',
      icon: FileText,
      placeholder: 'Paste the suspicious text or message here...'
    },
    {
      value: 'url' as SubmissionType,
      label: 'Suspicious URL',
      description: 'Submit suspicious links or websites',
      icon: Link,
      placeholder: 'Enter the suspicious URL here...'
    },
    {
      value: 'file' as SubmissionType,
      label: 'Suspicious File',
      description: 'Upload suspicious files for analysis',
      icon: Upload,
      placeholder: 'Select a file to upload...'
    }
  ]

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Submit Incident</h1>
        <p className="mt-2 text-gray-600">
          Report suspicious content, URLs, or files for AI-powered threat analysis.
        </p>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Incident Type</h2>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 gap-4 mb-6">
            {typeOptions.map((option) => {
              const Icon = option.icon
              return (
                <button
                  key={option.value}
                  onClick={() => setType(option.value)}
                  className={cn(
                    'p-4 border-2 rounded-lg text-left transition-colors',
                    type === option.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  )}
                >
                  <div className="flex items-center">
                    <Icon className={cn(
                      'h-6 w-6 mr-3',
                      type === option.value ? 'text-blue-600' : 'text-gray-400'
                    )} />
                    <div>
                      <h3 className={cn(
                        'font-medium',
                        type === option.value ? 'text-blue-900' : 'text-gray-900'
                      )}>
                        {option.label}
                      </h3>
                      <p className={cn(
                        'text-sm mt-1',
                        type === option.value ? 'text-blue-700' : 'text-gray-500'
                      )}>
                        {option.description}
                      </p>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {type === 'file' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload File
                </label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-gray-400 transition-colors">
                  <div className="space-y-1 text-center">
                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="flex text-sm text-gray-600">
                      <label
                        htmlFor="file-upload"
                        className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                      >
                        <span>Upload a file</span>
                        <input
                          id="file-upload"
                          name="file-upload"
                          type="file"
                          className="sr-only"
                          onChange={handleFileChange}
                          accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.zip,.rar,.exe,.apk"
                        />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">
                      PDF, DOC, images, archives, executables up to 50MB
                    </p>
                  </div>
                </div>
                {file && (
                  <div className="mt-2 flex items-center text-sm text-gray-600">
                    <FileText className="h-4 w-4 mr-2" />
                    {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                  </div>
                )}
              </div>
            ) : (
              <div>
                <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
                  {type === 'url' ? 'URL' : 'Content'}
                </label>
                <textarea
                  id="content"
                  name="content"
                  rows={6}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={typeOptions.find(opt => opt.value === type)?.placeholder}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
                {type === 'url' && content && !validateUrl(content) && (
                  <div className="mt-2 flex items-center text-sm text-red-600">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    Please enter a valid URL
                  </div>
                )}
              </div>
            )}

            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
              <div className="flex">
                <AlertCircle className="h-5 w-5 text-yellow-400" />
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800">
                    Important Notice
                  </h3>
                  <div className="mt-2 text-sm text-yellow-700">
                    <ul className="list-disc list-inside space-y-1">
                      <li>Only submit content that you suspect to be malicious</li>
                      <li>Do not submit sensitive personal information</li>
                      <li>All submissions are logged and monitored</li>
                      <li>False reports may result in account restrictions</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading || !validateForm()}
                className={cn(
                  'inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
                  loading || !validateForm()
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                )}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Submit for Analysis
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
