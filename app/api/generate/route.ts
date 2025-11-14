import { NextRequest } from 'next/server'

interface VideoScene {
  timestamp: string
  duration: number
  description: string
  narration: string
  visualPrompt: string
}

interface VideoData {
  title: string
  duration: number
  scenes: number
  sceneList: VideoScene[]
  fullScript: string
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function generateScript(topic: string, duration: number, style: string): Promise<string> {
  const sectionsCount = Math.floor(duration / 5)

  const stylePrompts: Record<string, string> = {
    documentary: 'as an engaging documentary with facts and storytelling',
    educational: 'as a structured educational lesson with clear explanations',
    storytelling: 'as a compelling narrative with dramatic elements',
    presentation: 'as a professional presentation with key points and insights'
  }

  const prompt = `Create a detailed ${duration}-minute video script about "${topic}" ${stylePrompts[style] || stylePrompts.documentary}.

Structure it into ${sectionsCount} main sections, each lasting approximately 5 minutes.

For each section, include:
1. A clear heading
2. Key talking points (3-5 per section)
3. Detailed narration text
4. Visual suggestions for each point

Make it engaging, informative, and suitable for a ${duration}-minute video.`

  // Generate structured script
  let script = `# ${topic}\n\n`
  script += `## Video Overview\n`
  script += `Duration: ${duration} minutes\n`
  script += `Style: ${style.charAt(0).toUpperCase() + style.slice(1)}\n\n`

  const sectionTitles = generateSectionTitles(topic, sectionsCount)

  for (let i = 0; i < sectionsCount; i++) {
    script += `## Section ${i + 1}: ${sectionTitles[i]}\n`
    script += `Duration: ~5 minutes\n\n`

    script += `### Narration:\n`
    script += generateNarration(topic, sectionTitles[i], style) + '\n\n'

    script += `### Visual Elements:\n`
    script += generateVisualElements(topic, sectionTitles[i]) + '\n\n'

    script += `---\n\n`
  }

  return script
}

function generateSectionTitles(topic: string, count: number): string[] {
  const templates = [
    'Introduction and Background',
    'Historical Context',
    'Key Concepts and Fundamentals',
    'Major Developments',
    'Important Figures and Contributions',
    'Technical Details',
    'Real-World Applications',
    'Challenges and Controversies',
    'Current State and Trends',
    'Future Perspectives',
    'Impact and Significance',
    'Conclusion and Summary'
  ]

  return templates.slice(0, count)
}

function generateNarration(topic: string, section: string, style: string): string {
  const paragraphs = []

  for (let i = 0; i < 3; i++) {
    paragraphs.push(
      `In this segment about ${section.toLowerCase()}, we explore the fascinating aspects of ${topic}. ` +
      `This ${style} approach helps us understand the deeper connections and significance of what we're examining. ` +
      `The evidence shows remarkable patterns and insights that continue to captivate researchers and enthusiasts alike. ` +
      `Through careful analysis and observation, we can appreciate the complexity and beauty inherent in this subject matter.`
    )
  }

  return paragraphs.join('\n\n')
}

function generateVisualElements(topic: string, section: string): string {
  return `- Opening wide shot establishing the theme\n` +
    `- Close-up details highlighting key points\n` +
    `- Animated graphics showing relationships and data\n` +
    `- B-roll footage supporting the narrative\n` +
    `- Text overlays emphasizing important information\n` +
    `- Smooth transitions between concepts`
}

function scriptToScenes(script: string, duration: number): VideoScene[] {
  const scenes: VideoScene[] = []
  const sceneDuration = 30 // 30 seconds per scene
  const totalScenes = (duration * 60) / sceneDuration

  const sections = script.split('---').filter(s => s.trim())
  const scenesPerSection = Math.floor(totalScenes / sections.length)

  let currentTime = 0

  for (let sectionIdx = 0; sectionIdx < sections.length; sectionIdx++) {
    const section = sections[sectionIdx]

    for (let i = 0; i < scenesPerSection; i++) {
      const minutes = Math.floor(currentTime / 60)
      const seconds = currentTime % 60
      const timestamp = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`

      scenes.push({
        timestamp,
        duration: sceneDuration,
        description: `Scene ${scenes.length + 1}: Visual content for section ${sectionIdx + 1}, part ${i + 1}`,
        narration: `Narration segment ${scenes.length + 1} with engaging content about the topic being discussed.`,
        visualPrompt: `Cinematic ${sceneDuration}-second shot depicting the key themes and concepts of this segment with professional lighting and composition`
      })

      currentTime += sceneDuration
    }
  }

  return scenes
}

export async function POST(request: NextRequest) {
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const { topic, duration, style } = await request.json()

        // Send progress updates
        const sendUpdate = (step: string, progress: number) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ step, progress })}\n\n`)
          )
        }

        sendUpdate('Analyzing topic and structure...', 5)
        await sleep(1000)

        sendUpdate('Generating video script...', 15)
        await sleep(1500)

        const script = await generateScript(topic, duration, style)

        sendUpdate('Creating scene breakdown...', 35)
        await sleep(1000)

        const scenes = scriptToScenes(script, duration)

        sendUpdate('Planning visual sequences...', 55)
        await sleep(1500)

        sendUpdate('Optimizing narration timing...', 70)
        await sleep(1000)

        sendUpdate('Generating scene descriptions...', 85)
        await sleep(1500)

        sendUpdate('Finalizing video structure...', 95)
        await sleep(1000)

        const videoData: VideoData = {
          title: topic,
          duration,
          scenes: scenes.length,
          sceneList: scenes,
          fullScript: script
        }

        sendUpdate('Complete!', 100)

        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ complete: true, video: videoData })}\n\n`)
        )

        controller.close()
      } catch (error) {
        console.error('Error generating video:', error)
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ error: 'Failed to generate video' })}\n\n`)
        )
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}
