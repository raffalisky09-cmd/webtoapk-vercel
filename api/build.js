export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { url, appName, pkg } = req.body;

  if (!url || !appName || !pkg) {
    return res.status(400).json({ error: 'url, appName, pkg wajib diisi' });
  }

  const owner = process.env.GITHUB_OWNER;
  const repo = process.env.GITHUB_REPO;
  const token = process.env.GITHUB_TOKEN;
  const workflow = process.env.GITHUB_WORKFLOW || 'build-apk.yml';

  try {
    const response = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/actions/workflows/${workflow}/dispatches`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.github+json',
          'Content-Type': 'application/json',
          'X-GitHub-Api-Version': '2022-11-28'
        },
        body: JSON.stringify({
          ref: 'main',
          inputs: { url, appName, pkg }
        })
      }
    );

    if (!response.ok) {
      const error = await response.text();
      return res.status(500).json({
        error: 'GitHub API error',
        status: response.status,
        detail: error
      });
    }

    return res.status(200).json({ success: true, message: 'Build triggered' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
