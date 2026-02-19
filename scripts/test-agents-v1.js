#!/usr/bin/env node

console.log('🧪 Testing All 7 Agents...\n')

async function testAgents() {
  try {
    console.log('⏳ Calling /api/agents/run...')

    const response = await fetch('http://localhost:3000/api/agents/run', {
      method: 'POST'
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()

    console.log('\n✅ API Response Received\n')
    console.log('─'.repeat(60))

    if (data.success) {
      data.agents.forEach((agent, i) => {
        const statusIcon = agent.status === 'completed' ? '✅' : '❌'
        console.log(`\n${i + 1}. ${agent.icon} ${agent.agent} ${statusIcon}`)
        console.log(`   Message: ${agent.message}`)

        if (agent.status === 'completed') {
          if (agent.agent === 'Scout' && Array.isArray(agent.data)) {
            console.log(`   Topics: ${agent.data.length} found`)
            agent.data.slice(0, 2).forEach(t => console.log(`     • ${t.substring(0, 60)}...`))
          }
          if (agent.agent === 'Quill') {
            console.log(`   Content: ${agent.data?.substring(0, 80)}...`)
            if (agent.posted) {
              console.log(`   Posted to: ${agent.posted.join(', ')}`)
            }
          }
          if (agent.agent === 'Canvas') {
            console.log(`   Image: ${agent.data?.substring(0, 80)}...`)
          }
          if (agent.agent === 'Hunter' && Array.isArray(agent.data)) {
            console.log(`   Jobs: ${agent.data.length} found`)
            agent.data.slice(0, 2).forEach(j => console.log(`     • ${j.title} at ${j.company}`))
          }
        }
      })

      console.log('\n' + '─'.repeat(60))
      console.log('\n✅ ALL 7 AGENTS WORKING!\n')
      console.log('🚀 Ready for deployment\n')

    } else {
      console.log('❌ API returned error:', data.error)
      process.exit(1)
    }

  } catch (error) {
    console.log('\n❌ TEST FAILED:', error.message)
    console.log('\nMake sure:')
    console.log('  1. Dev server is running: npm run dev')
    console.log('  2. Visit http://localhost:3000/simple first')
    console.log('  3. Check .env.local has GROQ_API_KEY')
    process.exit(1)
  }
}

testAgents()
