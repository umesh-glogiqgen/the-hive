#!/usr/bin/env node

/**
 * Environment Variable Checker
 * Checks if all required env vars are set
 */

// Load .env.local
require('dotenv').config({ path: require('path').join(__dirname, '../.env.local') })

console.log('🔍 Checking Environment Variables...\n')

const required = {
  'NEXT_PUBLIC_SUPABASE_URL': process.env.NEXT_PUBLIC_SUPABASE_URL,
  'NEXT_PUBLIC_SUPABASE_ANON_KEY': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  'SUPABASE_SERVICE_ROLE_KEY': process.env.SUPABASE_SERVICE_ROLE_KEY,
  'GROQ_API_KEY': process.env.GROQ_API_KEY
}

const optional = {
  'TELEGRAM_BOT_TOKEN': process.env.TELEGRAM_BOT_TOKEN,
  'TELEGRAM_CHAT_ID': process.env.TELEGRAM_CHAT_ID,
  'GEMINI_API_KEY': process.env.GEMINI_API_KEY
}

let missing = []
let present = []

console.log('📋 REQUIRED Variables:\n')
for (const [key, value] of Object.entries(required)) {
  if (value) {
    console.log(`✅ ${key}: ${value.substring(0, 10)}...`)
    present.push(key)
  } else {
    console.log(`❌ ${key}: NOT SET`)
    missing.push(key)
  }
}

console.log('\n📋 OPTIONAL Variables:\n')
for (const [key, value] of Object.entries(optional)) {
  if (value) {
    console.log(`✅ ${key}: ${value.substring(0, 10)}...`)
  } else {
    console.log(`⚠️  ${key}: NOT SET (optional)`)
  }
}

console.log('\n' + '─'.repeat(50))
if (missing.length === 0) {
  console.log('✅ All required variables are set!')
  console.log('\nYou can run: npm run daemon')
} else {
  console.log('❌ Missing required variables:')
  missing.forEach(key => console.log(`   - ${key}`))
  console.log('\nSet these in your .env.local file')
  console.log('\nExample .env.local:')
  console.log('NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co')
  console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...')
  console.log('SUPABASE_SERVICE_ROLE_KEY=eyJxxx...')
  console.log('GROQ_API_KEY=gsk_xxx...')
}
console.log('─'.repeat(50))
