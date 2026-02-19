#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: require('path').join(__dirname, '../.env.local') });

console.log('🔍 Testing Connections...\n');

// Check env vars
console.log('Environment Variables:');
console.log('  SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ SET' : '❌ MISSING');
console.log('  ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ SET' : '❌ MISSING');
console.log('  SERVICE_KEY:', process.env.SUPABASE_SERVICE_ROLE_KEY ? '✅ SET' : '❌ MISSING');
console.log('  GROQ_KEY:', process.env.GROQ_API_KEY ? '✅ SET' : '❌ MISSING');
console.log('');

async function testSupabase() {
  console.log('Testing Supabase connection...');

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  try {
    const { data, error } = await supabase
      .from('agent_outputs')
      .select('id')
      .limit(1);

    if (error) {
      console.log('❌ Supabase ERROR:', error.message);
      if (error.message.includes('relation')) {
        console.log('   → Table "agent_outputs" does not exist!');
        console.log('   → Run the SQL from supabase-outputs-schema.sql');
      }
      return false;
    } else {
      console.log('✅ Supabase connected!');
      return true;
    }
  } catch (err) {
    console.log('❌ Connection failed:', err.message);
    return false;
  }
}

async function testGroq() {
  console.log('Testing Groq API...');

  try {
    const response = await fetch('https://api.groq.com/openai/v1/models', {
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
      }
    });

    if (response.ok) {
      console.log('✅ Groq API connected!');
      return true;
    } else {
      console.log('❌ Groq API failed:', response.status, response.statusText);
      return false;
    }
  } catch (err) {
    console.log('❌ Groq API error:', err.message);
    return false;
  }
}

async function testGoogleNews() {
  console.log('Testing Google News RSS...');

  try {
    const response = await fetch('https://news.google.com/rss/search?q=AI&hl=en-US&gl=US&ceid=US:en');

    if (response.ok) {
      console.log('✅ Google News accessible!');
      return true;
    } else {
      console.log('❌ Google News failed:', response.status);
      return false;
    }
  } catch (err) {
    console.log('❌ Google News error:', err.message);
    return false;
  }
}

async function main() {
  const results = {
    supabase: await testSupabase(),
    groq: await testGroq(),
    news: await testGoogleNews()
  };

  console.log('\n' + '─'.repeat(50));
  console.log('Summary:');
  console.log('  Supabase:', results.supabase ? '✅' : '❌');
  console.log('  Groq API:', results.groq ? '✅' : '❌');
  console.log('  Google News:', results.news ? '✅' : '❌');

  if (results.supabase && results.groq && results.news) {
    console.log('\n✅ All connections working! Ready to run agents.');
  } else {
    console.log('\n❌ Some connections failed. Fix these before running daemon.');
  }
  console.log('─'.repeat(50));
}

main().catch(console.error);
