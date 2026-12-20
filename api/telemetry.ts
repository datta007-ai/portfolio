export const config = {
  runtime: 'edge',
};

import { EXTERNAL_LINKS } from '../src/data/links';

const GITHUB_COMMIT_ENDPOINT =
  'https://api.github.com/repos/datta007-ai/portfolio/commits/main';

const DEPLOYMENT_TARGETS: Array<{ id: string; url: string }> = [
  { id: 'investment-case', url: EXTERNAL_LINKS.theInvestmentCase },
  { id: 'krishna-corridor', url: EXTERNAL_LINKS.krishnaCorridor },
  { id: 'hack-ranker', url: EXTERNAL_LINKS.hackRankerProfile },
  { id: 'srm-portal', url: EXTERNAL_LINKS.srmPortalFigma },
];

interface CommitTelemetry {
  sha: string;
  timestamp: string;
}

interface DeploymentTelemetry {
  status: 'online' | 'degraded';
  latencyMs: number;
}

async function fetchLatestCommit(): Promise<CommitTelemetry | null> {
  try {
    const res = await fetch(GITHUB_COMMIT_ENDPOINT, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'datta-ayyagari-portfolio-telemetry',
      },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      sha?: string;
      commit?: { committer?: { date?: string }; author?: { date?: string } };
    };
    if (!data.sha) return null;
    const timestamp =
      data.commit?.committer?.date || data.commit?.author?.date || new Date().toISOString();
    return {
      sha: data.sha.slice(0, 7),
      timestamp,
    };
  } catch {
    return null;
  }
}

async function checkDeployment(url: string): Promise<DeploymentTelemetry> {
  const start = Date.now();
  try {
    const res = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: AbortSignal.timeout(2500),
    });
    const latencyMs = Math.max(1, Date.now() - start);
    // Some hosts (e.g. Figma/HackerRank) return 403/405 to Edge HEAD probes despite being reachable
    const healthy = (res.status >= 200 && res.status < 400) || res.status === 405;
    return {
      status: healthy ? 'online' : 'degraded',
      latencyMs,
    };
  } catch {
    return {
      status: 'degraded',
      latencyMs: Math.max(1, Date.now() - start),
    };
  }
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'GET') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        Allow: 'GET',
      },
    });
  }

  const [commit, deploymentEntries] = await Promise.all([
    fetchLatestCommit(),
    Promise.all(
      DEPLOYMENT_TARGETS.map(async (target) => [target.id, await checkDeployment(target.url)] as const)
    ),
  ]);

  const deployments: Record<string, DeploymentTelemetry> = Object.fromEntries(deploymentEntries);

  return new Response(
    JSON.stringify({
      generatedAt: new Date().toISOString(),
      branch: 'main',
      commit,
      deployments,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'X-Content-Type-Options': 'nosniff',
      },
    }
  );
}
