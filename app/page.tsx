'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Video, Sparkles, Clock, Download, Play } from 'lucide-react'

export default function Home() {
  const [topic, setTopic] = useState('')
  const [duration, setDuration] = useState('30')
  const [style, setStyle] = useState('documentary')
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [videoData, setVideoData] = useState<any>(null)
  const [currentStep, setCurrentStep] = useState('')

  const generateVideo = async () => {
    if (!topic.trim()) return

    setLoading(true)
    setProgress(0)
    setVideoData(null)
    setCurrentStep('Initializing...')

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, duration: parseInt(duration), style }),
      })

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value)
          const lines = chunk.split('\n')

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = JSON.parse(line.slice(6))

              if (data.progress !== undefined) {
                setProgress(data.progress)
              }
              if (data.step) {
                setCurrentStep(data.step)
              }
              if (data.complete) {
                setVideoData(data.video)
                setLoading(false)
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Error:', error)
      setLoading(false)
      setCurrentStep('Error generating video. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center mb-4">
            <Video className="w-16 h-16 text-purple-400 mr-4" />
            <h1 className="text-5xl font-bold text-white">AI Video Generator</h1>
          </div>
          <p className="text-xl text-purple-200">Create 30-60 minute AI-powered videos for free</p>
        </motion.div>

        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl"
          >
            <div className="space-y-6">
              <div>
                <label className="block text-white font-semibold mb-2">Video Topic</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., The History of Ancient Rome, Deep Sea Exploration..."
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-purple-200 border border-purple-300/30 focus:outline-none focus:border-purple-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white font-semibold mb-2">Duration (minutes)</label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white border border-purple-300/30 focus:outline-none focus:border-purple-400"
                  >
                    <option value="30">30 minutes</option>
                    <option value="45">45 minutes</option>
                    <option value="60">60 minutes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-white font-semibold mb-2">Video Style</label>
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white border border-purple-300/30 focus:outline-none focus:border-purple-400"
                  >
                    <option value="documentary">Documentary</option>
                    <option value="educational">Educational</option>
                    <option value="storytelling">Storytelling</option>
                    <option value="presentation">Presentation</option>
                  </select>
                </div>
              </div>

              <button
                onClick={generateVideo}
                disabled={loading || !topic.trim()}
                className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-lg hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
              >
                <Sparkles className="w-5 h-5" />
                <span>{loading ? 'Generating...' : 'Generate Video'}</span>
              </button>
            </div>

            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-8 space-y-4"
              >
                <div className="bg-white/10 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-semibold">{currentStep}</span>
                    <span className="text-purple-300">{progress}%</span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-3">
                    <motion.div
                      className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {videoData && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 space-y-4"
              >
                <div className="bg-white/10 rounded-lg p-6">
                  <h3 className="text-2xl font-bold text-white mb-4">Your Video is Ready!</h3>

                  <div className="bg-black/40 rounded-lg p-4 mb-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <Play className="w-6 h-6 text-purple-400" />
                      <h4 className="text-lg font-semibold text-white">{videoData.title}</h4>
                    </div>
                    <div className="flex items-center space-x-4 text-purple-200 text-sm">
                      <span className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {videoData.duration} minutes
                      </span>
                      <span>{videoData.scenes} scenes</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-white font-semibold">Scenes Preview:</h4>
                    <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                      {videoData.sceneList.map((scene: any, idx: number) => (
                        <div key={idx} className="bg-black/30 rounded-lg p-3">
                          <div className="aspect-video bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded mb-2 flex items-center justify-center">
                            <span className="text-white/60 text-sm">Scene {idx + 1}</span>
                          </div>
                          <p className="text-purple-100 text-xs line-clamp-2">{scene.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      const dataStr = JSON.stringify(videoData, null, 2)
                      const blob = new Blob([dataStr], { type: 'application/json' })
                      const url = URL.createObjectURL(blob)
                      const a = document.createElement('a')
                      a.href = url
                      a.download = `${videoData.title.replace(/\s+/g, '_')}.json`
                      a.click()
                    }}
                    className="w-full mt-4 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all flex items-center justify-center space-x-2"
                  >
                    <Download className="w-5 h-5" />
                    <span>Download Video Data</span>
                  </button>

                  <div className="mt-4 p-4 bg-blue-500/20 rounded-lg border border-blue-400/30">
                    <p className="text-blue-100 text-sm">
                      📹 Video data includes full script, scene descriptions, and timestamps. Use with video editing software or AI video tools to render the final video.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 text-center">
              <Video className="w-12 h-12 text-purple-400 mx-auto mb-3" />
              <h3 className="text-white font-semibold mb-2">AI-Powered</h3>
              <p className="text-purple-200 text-sm">Advanced AI generates complete video scripts and scenes</p>
            </div>
            <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 text-center">
              <Clock className="w-12 h-12 text-purple-400 mx-auto mb-3" />
              <h3 className="text-white font-semibold mb-2">Long-Form Content</h3>
              <p className="text-purple-200 text-sm">Create videos from 30 to 60 minutes in length</p>
            </div>
            <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 text-center">
              <Sparkles className="w-12 h-12 text-purple-400 mx-auto mb-3" />
              <h3 className="text-white font-semibold mb-2">100% Free</h3>
              <p className="text-purple-200 text-sm">No limits, no watermarks, completely free to use</p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
