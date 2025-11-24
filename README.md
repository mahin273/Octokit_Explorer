# Octokit Explorer Service

A minimal Node.js REST API service to explore GitHub's Octokit functionality. Test all endpoints using Postman or any HTTP client.

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   - Copy `.env.example` to `.env`
   - Get a GitHub Personal Access Token from: https://github.com/settings/tokens
   - Required scopes: `repo`, `user`
   - Add your token to `.env`:
     ```
     GITHUB_TOKEN=your_github_token_here
     PORT=3000
     ```

3. **Run the service:**
   ```bash
   npm start
   ```
   
   Or with auto-reload during development:
   ```bash
   npm run dev
   ```

## Available Endpoints

### General
- `GET /health` - Health check
- `GET /api/endpoints` - List all available endpoints
- `GET /api/rate-limit` - Check GitHub API rate limit status

### User Operations
- `GET /api/user` - Get authenticated user information
- `GET /api/users/:username` - Get user by username

### Repository Operations
- `GET /api/repos` - List repositories for authenticated user
  - Query params: `per_page`, `page`, `sort`, `type`
- `GET /api/repos/:owner/:repo` - Get specific repository
- `GET /api/repos/:owner/:repo/languages` - Get repository languages
- `GET /api/repos/:owner/:repo/contributors` - List contributors
- `GET /api/repos/:owner/:repo/contents/*` - Get repository content
  - Query params: `ref` (branch/tag)

### Commits
- `GET /api/repos/:owner/:repo/commits` - List commits
  - Query params: `per_page`, `page`, `sha`
- `GET /api/repos/:owner/:repo/commits/:ref` - Get specific commit

### Branches
- `GET /api/repos/:owner/:repo/branches` - List branches
  - Query params: `per_page`, `page`

### Pull Requests
- `GET /api/repos/:owner/:repo/pulls` - List pull requests
  - Query params: `state`, `per_page`, `page`
- `GET /api/repos/:owner/:repo/pulls/:pull_number` - Get specific pull request

### Issues
- `GET /api/repos/:owner/:repo/issues` - List issues
  - Query params: `state`, `per_page`, `page`
- `POST /api/repos/:owner/:repo/issues` - Create an issue
  - Body: `{ "title": "Issue title", "body": "Description", "labels": [], "assignees": [] }`

### Search
- `GET /api/search/repositories` - Search repositories
  - Query params: `q` (required), `sort`, `order`, `per_page`, `page`
- `GET /api/search/users` - Search users
  - Query params: `q` (required), `sort`, `order`, `per_page`, `page`

## Example Postman Requests

### Get Authenticated User
```
GET http://localhost:3000/api/user
```

### List Your Repositories
```
GET http://localhost:3000/api/repos?per_page=5&sort=updated
```

### Get Specific Repository
```
GET http://localhost:3000/api/repos/octocat/Hello-World
```

### List Commits
```
GET http://localhost:3000/api/repos/octocat/Hello-World/commits?per_page=10
```

### Search Repositories
```
GET http://localhost:3000/api/search/repositories?q=octokit&sort=stars&per_page=5
```

### Create an Issue
```
POST http://localhost:3000/api/repos/:owner/:repo/issues
Content-Type: application/json

{
  "title": "Test issue from Octokit Explorer",
  "body": "This is a test issue created via the API",
  "labels": ["bug"]
}
```

## Response Format

All responses follow this format:

**Success:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "error": "Error message"
}
```

## Notes

- All endpoints return JSON responses
- Authentication is handled automatically using the `GITHUB_TOKEN` from environment variables
- Rate limits apply based on your GitHub token (5000 requests/hour for authenticated requests)
- Check `/api/rate-limit` to monitor your usage

## Tech Stack

- **Express.js** - Web framework
- **Octokit** - Official GitHub REST API client
- **dotenv** - Environment variable management
