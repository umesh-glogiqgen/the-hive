const { searchJobs } = require('./lib/services/job-search.ts');

async function test() {
  console.log('Searching for real jobs...');
  const jobs = await searchJobs('web developer', 10);
  console.log('\nREAL JOBS FOUND:', jobs.length);
  jobs.forEach((job, i) => {
    console.log(`\n${i+1}. ${job.title}`);
    console.log(`   Platform: ${job.source}`);
    console.log(`   Link: ${job.link}`);
  });
}

test().catch(console.error);
