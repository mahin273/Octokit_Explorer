import express from 'express';
import { Octokit } from 'octokit';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Initialize Octokit
const getOctokit = () => {
  if (!process.env.GITHUB_TOKEN) {
    throw new Error('GITHUB_TOKEN is not set in environment variables');
  }
  return new Octokit({ auth: process.env.GITHUB_TOKEN });
};

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Octokit Explorer Service is running' });
});

// Get authenticated user information
app.get('/api/user', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { data } = await octokit.rest.users.getAuthenticated();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get user by username
app.get('/api/users/:username', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { username } = req.params;
    const { data } = await octokit.rest.users.getByUsername({ username });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// List repositories for authenticated user
app.get('/api/repos', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { per_page = 10, page = 1, sort = 'updated', type = 'all' } = req.query;

    const { data } = await octokit.rest.repos.listForAuthenticatedUser({
      per_page: parseInt(per_page),
      page: parseInt(page),
      sort,
      type
    });

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get specific repository
app.get('/api/repos/:owner/:repo', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { owner, repo } = req.params;
    const { data } = await octokit.rest.repos.get({ owner, repo });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// List commits for a repository
app.get('/api/repos/:owner/:repo/commits', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { owner, repo } = req.params;
    const { per_page = 10, page = 1, sha } = req.query;

    const params = {
      owner,
      repo,
      per_page: parseInt(per_page),
      page: parseInt(page)
    };

    if (sha) params.sha = sha;

    const { data } = await octokit.rest.repos.listCommits(params);
    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get a specific commit
app.get('/api/repos/:owner/:repo/commits/:ref', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { owner, repo, ref } = req.params;
    const { data } = await octokit.rest.repos.getCommit({ owner, repo, ref });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// List branches
app.get('/api/repos/:owner/:repo/branches', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { owner, repo } = req.params;
    const { per_page = 10, page = 1 } = req.query;

    const { data } = await octokit.rest.repos.listBranches({
      owner,
      repo,
      per_page: parseInt(per_page),
      page: parseInt(page)
    });

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// List pull requests
app.get('/api/repos/:owner/:repo/pulls', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { owner, repo } = req.params;
    const { state = 'open', per_page = 10, page = 1 } = req.query;

    const { data } = await octokit.rest.pulls.list({
      owner,
      repo,
      state,
      per_page: parseInt(per_page),
      page: parseInt(page)
    });

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get a specific pull request
app.get('/api/repos/:owner/:repo/pulls/:pull_number', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { owner, repo, pull_number } = req.params;
    const { data } = await octokit.rest.pulls.get({
      owner,
      repo,
      pull_number: parseInt(pull_number)
    });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// List issues
app.get('/api/repos/:owner/:repo/issues', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { owner, repo } = req.params;
    const { state = 'open', per_page = 10, page = 1 } = req.query;

    const { data } = await octokit.rest.issues.listForRepo({
      owner,
      repo,
      state,
      per_page: parseInt(per_page),
      page: parseInt(page)
    });

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create an issue
app.post('/api/repos/:owner/:repo/issues', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { owner, repo } = req.params;
    const { title, body, labels, assignees } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, error: 'Title is required' });
    }

    const { data } = await octokit.rest.issues.create({
      owner,
      repo,
      title,
      body,
      labels,
      assignees
    });

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// List repository contributors
app.get('/api/repos/:owner/:repo/contributors', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { owner, repo } = req.params;
    const { per_page = 10, page = 1 } = req.query;

    const { data } = await octokit.rest.repos.listContributors({
      owner,
      repo,
      per_page: parseInt(per_page),
      page: parseInt(page)
    });

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Search repositories
app.get('/api/search/repositories', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { q, sort, order = 'desc', per_page = 10, page = 1 } = req.query;

    if (!q) {
      return res.status(400).json({ success: false, error: 'Query parameter "q" is required' });
    }

    const { data } = await octokit.rest.search.repos({
      q,
      sort,
      order,
      per_page: parseInt(per_page),
      page: parseInt(page)
    });

    res.json({ success: true, total_count: data.total_count, data: data.items });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Search users
app.get('/api/search/users', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { q, sort, order = 'desc', per_page = 10, page = 1 } = req.query;

    if (!q) {
      return res.status(400).json({ success: false, error: 'Query parameter "q" is required' });
    }

    const { data } = await octokit.rest.search.users({
      q,
      sort,
      order,
      per_page: parseInt(per_page),
      page: parseInt(page)
    });

    res.json({ success: true, total_count: data.total_count, data: data.items });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get repository content - WITH DECODED CONTENT SUPPORT
app.get('/api/repos/:owner/:repo/contents/*', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { owner, repo } = req.params;
    const path = req.params[0] || '';
    const { ref, decode } = req.query;

    const params = { owner, repo, path };
    if (ref) params.ref = ref;

    const { data } = await octokit.rest.repos.getContent(params);

    // If it's a file and decode=true, add decoded content
    if (data.type === 'file' && data.content && decode === 'true') {
      try {
        const decodedContent = Buffer.from(data.content, 'base64').toString('utf-8');
        return res.json({
          success: true,
          data: {
            ...data,
            decoded_content: decodedContent 
          }
        });
      } catch (decodeError) {

        return res.json({ success: true, data });
      }
    }

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Helper function to recursively get all files (metadata only - fast!)
async function getAllFiles(octokit, owner, repo, path = '', ref = null) {
  const params = { owner, repo, path };
  if (ref) params.ref = ref;

  const { data } = await octokit.rest.repos.getContent(params);
  const files = [];

  if (!Array.isArray(data)) {
    if (data.type === 'file') {
      return [data];
    }
    return [];
  }

  for (const item of data) {
    if (item.type === 'file') {
      files.push(item);
    } else if (item.type === 'dir') {
      const subFiles = await getAllFiles(octokit, owner, repo, item.path, ref);
      files.push(...subFiles);
    }
  }

  return files;
}

// Get all files from repository recursively
app.get('/api/repos/:owner/:repo/files/all', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { owner, repo } = req.params;
    const { ref, limit, withContent } = req.query;

    let allFiles = await getAllFiles(octokit, owner, repo, '', ref);

    if (limit) {
      allFiles = allFiles.slice(0, parseInt(limit));
    }

    // If withContent=true, fetch content for each file
    if (withContent === 'true') {
      const filesWithContent = [];

      for (const file of allFiles) {
        try {
          const fileParams = { owner, repo, path: file.path };
          if (ref) fileParams.ref = ref;

          const { data: fileData } = await octokit.rest.repos.getContent(fileParams);

          // Decode Base64 content automatically
          if (fileData.content && fileData.encoding === 'base64') {
            try {
              fileData.decoded_content = Buffer.from(fileData.content, 'base64').toString('utf-8');
            } catch (decodeError) {
              // Binary file - keep as is
            }
          }

          filesWithContent.push(fileData);
        } catch (error) {
          // If we can't fetch content, include the file without content
          filesWithContent.push(file);
        }
      }

      return res.json({
        success: true,
        total_files: filesWithContent.length,
        files: filesWithContent
      });
    }

    res.json({
      success: true,
      total_files: allFiles.length,
      files: allFiles,
      note: "Use ?withContent=true to get file content, or use /contents/:path?decode=true for individual files"
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// List repository languages
app.get('/api/repos/:owner/:repo/languages', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { owner, repo } = req.params;
    const { data } = await octokit.rest.repos.listLanguages({ owner, repo });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get rate limit status
app.get('/api/rate-limit', async (req, res) => {
  try {
    const octokit = getOctokit();
    const { data } = await octokit.rest.rateLimit.get();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// List available endpoints
app.get('/api/endpoints', (req, res) => {
  const endpoints = [
    { method: 'GET', path: '/health', description: 'Health check' },
    { method: 'GET', path: '/api/user', description: 'Get authenticated user' },
    { method: 'GET', path: '/api/users/:username', description: 'Get user by username' },
    { method: 'GET', path: '/api/repos', description: 'List repositories for authenticated user' },
    { method: 'GET', path: '/api/repos/:owner/:repo', description: 'Get specific repository' },
    { method: 'GET', path: '/api/repos/:owner/:repo/commits', description: 'List commits' },
    { method: 'GET', path: '/api/repos/:owner/:repo/commits/:ref', description: 'Get specific commit' },
    { method: 'GET', path: '/api/repos/:owner/:repo/branches', description: 'List branches' },
    { method: 'GET', path: '/api/repos/:owner/:repo/pulls', description: 'List pull requests' },
    { method: 'GET', path: '/api/repos/:owner/:repo/pulls/:pull_number', description: 'Get specific pull request' },
    { method: 'GET', path: '/api/repos/:owner/:repo/issues', description: 'List issues' },
    { method: 'POST', path: '/api/repos/:owner/:repo/issues', description: 'Create an issue' },
    { method: 'GET', path: '/api/repos/:owner/:repo/contributors', description: 'List contributors' },
    { method: 'GET', path: '/api/repos/:owner/:repo/contents/*', description: 'Get repository content (use ?decode=true for readable content)' },
    { method: 'GET', path: '/api/repos/:owner/:repo/files/all', description: 'Get all files recursively (metadata + download_url, use ?limit=N)' },
    { method: 'GET', path: '/api/repos/:owner/:repo/languages', description: 'List repository languages' },
    { method: 'GET', path: '/api/search/repositories', description: 'Search repositories' },
    { method: 'GET', path: '/api/search/users', description: 'Search users' },
    { method: 'GET', path: '/api/rate-limit', description: 'Get rate limit status' },
    { method: 'GET', path: '/api/endpoints', description: 'List all available endpoints' }
  ];

  res.json({ success: true, endpoints });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(` Octokit Explorer Service running on http://localhost:${PORT}`);
  console.log(`Available endpoints: http://localhost:${PORT}/api/endpoints`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
