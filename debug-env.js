// Environment variable checker for Render deployment
console.log('🔍 Environment Variables Check on Render:');
console.log('================================');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('PORT:', process.env.PORT);
console.log('DATABASE_URL exists:', !!process.env.DATABASE_URL);
console.log('DATABASE_URL length:', process.env.DATABASE_URL?.length || 0);
console.log('DATABASE_URL preview:', process.env.DATABASE_URL?.substring(0, 50) + '...' || 'undefined');
console.log('BACKEND_PORT:', process.env.BACKEND_PORT);
console.log('================================');

// Also log all environment variables that start with common prefixes
const envKeys = Object.keys(process.env).filter(key => 
  key.startsWith('DATABASE') || 
  key.startsWith('PG') || 
  key.startsWith('POSTGRES') ||
  key.startsWith('RENDER')
);

console.log('Database-related env vars:', envKeys);
envKeys.forEach(key => {
  const value = process.env[key];
  console.log(`${key}: ${value?.substring(0, 30)}...`);
});

console.log('Total env vars:', Object.keys(process.env).length);