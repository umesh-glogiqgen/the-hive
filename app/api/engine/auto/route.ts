export const runtime = 'edge';
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Simple agent implementations (real work!)
async function runScout() {
  try {
    // Search Google News RSS (free, no API key)
    const topic = 'AI automation'
    const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(topic)}&hl=en-US&gl=US&ceid=US:en`

    const response = await fetch(rssUrl)
    const text = await response.text()

    // Parse RSS (simple regex)
    const titleMatches = text.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/g) || []
    const titles = titleMatches.slice(0, 5).map(t =>
      t.replace(/<title><!\[CDATA\[/, '').replace(/\]\]><\/title>/, '')
    )

    // Save to database
    await supabase.from('agent_outputs').insert({
      agent_id: 'scout',
      agent_name: 'Scout',
      type: 'analysis',
      title: `AI Automation Trends - ${new Date().toLocaleDateString()}`,
      description: `Found ${titles.length} trending articles`,
      content: { topics: titles, source: 'Google News' },
      status: 'published'
    })

    return { success: true, found: titles.length }
  } catch (error) {
    console.error('Scout error:', error)
    return { success: false, error: String(error) }
  }
}

async function runQuill() {
  try {
    // Get Scout's latest findings
    const { data: scoutData } = await supabase
      .from('agent_outputs')
      .select('*')
      .eq('agent_id', 'scout')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (!scoutData) {
      return { success: false, error: 'No Scout data found' }
    }

    // Use Groq AI to write content
    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{
          role: 'user',
          content: `Write a short blog post (2-3 paragraphs) about these AI automation trends: ${JSON.stringify(scoutData.content.topics)}. Make it engaging and informative.`
        }],
        temperature: 0.7,
        max_tokens: 500
      })
    })

    const groqData = await groqResponse.json()
    const content = groqData.choices[0].message.content

    // Save to database
    const { data: output } = await supabase
      .from('agent_outputs')
      .insert({
        agent_id: 'quill',
        agent_name: 'Quill',
        type: 'content',
        title: 'AI Automation Trends Today',
        description: 'Latest insights on AI automation tools and trends',
        content: { text: content, word_count: content.split(' ').length },
        status: 'published'
      })
      .select()
      .single()

    // Post to Telegram if configured
    if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
      await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID,
          text: `✍️ New Post by Quill\n\n${content}\n\n#AIAutomation #TheHive`,
          parse_mode: 'HTML'
        })
      })
    }

    return { success: true, wordCount: content.split(' ').length }
  } catch (error) {
    console.error('Quill error:', error)
    return { success: false, error: String(error) }
  }
}

async function runCanvas() {
  try {
    // Get Quill's latest post for title
    const { data: quillData } = await supabase
      .from('agent_outputs')
      .select('*')
      .eq('agent_id', 'quill')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (!quillData) {
      return { success: false, error: 'No Quill data found' }
    }

    // Generate image with Pollinations.ai (FREE, unlimited)
    const prompt = encodeURIComponent('futuristic AI automation dashboard, modern tech, professional')
    const imageUrl = `https://pollinations.ai/p/${prompt}?width=1200&height=630&seed=${Date.now()}`

    // Save to database
    await supabase.from('agent_outputs').insert({
      agent_id: 'canvas',
      agent_name: 'Canvas',
      type: 'image',
      title: `Featured: ${quillData.title}`,
      description: 'AI-generated featured image',
      content: { prompt: 'AI automation dashboard', dimensions: '1200x630' },
      url: imageUrl,
      status: 'published'
    })

    return { success: true, imageUrl }
  } catch (error) {
    console.error('Canvas error:', error)
    return { success: false, error: String(error) }
  }
}

async function runHunter() {
  try {
    // Search RemoteOK API (free, no key needed)
    const response = await fetch('https://remoteok.com/api')
    const jobs = await response.json()

    // Filter AI/developer jobs
    const aiJobs = jobs
      .filter((j: any) => j.position && (
        j.position.toLowerCase().includes('ai') ||
        j.position.toLowerCase().includes('developer') ||
        j.position.toLowerCase().includes('engineer')
      ))
      .slice(0, 3)

    // Save each job
    for (const job of aiJobs) {
      await supabase.from('agent_outputs').insert({
        agent_id: 'hunter',
        agent_name: 'Hunter',
        type: 'job',
        title: job.position,
        description: `${job.company} • Remote • Found on RemoteOK`,
        content: {
          company: job.company,
          location: job.location || 'Remote',
          tags: job.tags || [],
          description: job.description
        },
        url: `https://remoteok.com/remote-jobs/${job.id}`,
        status: 'published'
      })
    }

    // Post to Telegram
    if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID && aiJobs.length > 0) {
      const jobText = aiJobs.map((j: any) =>
        `🎯 ${j.position}\n💼 ${j.company}\n🔗 https://remoteok.com/remote-jobs/${j.id}`
      ).join('\n\n')

      await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID,
          text: `🎯 New Jobs by Hunter\n\n${jobText}\n\n#Jobs #TheHive`,
          parse_mode: 'HTML'
        })
      })
    }

    return { success: true, jobsFound: aiJobs.length }
  } catch (error) {
    console.error('Hunter error:', error)
    return { success: false, error: String(error) }
  }
}

// Main engine - runs all agents
export async function POST() {
  try {
    console.log('🤖 Starting auto-pilot engine...')

    const results = {
      scout: await runScout(),
      quill: await runQuill(),
      canvas: await runCanvas(),
      hunter: await runHunter()
    }

    console.log('✅ Auto-pilot complete:', results)

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      results
    })
  } catch (error) {
    console.error('Engine error:', error)
    return NextResponse.json({
      success: false,
      error: String(error)
    }, { status: 500 })
  }
}

// GET endpoint to check status
export async function GET() {
  try {
    // Get recent outputs
    const { data: outputs, error } = await supabase
      .from('agent_outputs')
      .select('agent_id, created_at')
      .order('created_at', { ascending: false })
      .limit(10)

    if (error) throw error

    // Count by agent
    const counts = outputs.reduce((acc: any, o) => {
      acc[o.agent_id] = (acc[o.agent_id] || 0) + 1
      return acc
    }, {})

    return NextResponse.json({
      status: 'running',
      lastRun: outputs[0]?.created_at,
      totalOutputs: outputs.length,
      byAgent: counts
    })
  } catch (error) {
    return NextResponse.json({
      status: 'error',
      error: String(error)
    }, { status: 500 })
  }
}
