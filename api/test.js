export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Simple test endpoint that doesn't require database
  res.status(200).json({ 
    status: 'ok', 
    message: 'Karate Dojo Academy API is running on Vercel',
    timestamp: new Date().toISOString(),
    environment: 'production',
    vercel: true,
    method: req.method,
    url: req.url
  });
}