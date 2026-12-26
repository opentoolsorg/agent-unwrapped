import { Link } from '@tanstack/react-router';
import type { LeaderboardEntry } from '../../server/leaderboard/functions';
import { agentLabel, formatCost, formatCount, formatDays, formatTokens } from './format';

function agentSummary(agents: LeaderboardEntry['agents']): string {
  const names = [...agents].sort((a, b) => b.tokens - a.tokens).map((agent) => agentLabel(agent.id));
  const extra = names.length - 3;
  return names.slice(0, 3).join(' · ') + (extra > 0 ? ` +${extra}` : '');
}

type RankedEntry = LeaderboardEntry & { rank: number };

export function LeaderboardTable({ entries }: { entries: RankedEntry[] }) {
  return (
    <table className="lb-table">
      <thead>
        <tr>
          <th scope="col">Rank</th>
          <th scope="col">Name</th>
          <th scope="col" className="lb-num lb-wide">Period</th>
          <th scope="col" className="lb-num lb-wide">Sessions</th>
          <th scope="col" className="lb-num lb-wide">Est. cost</th>
          <th scope="col" className="lb-num">Tokens</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => (
          <tr key={entry.id}>
            <td className="lb-rank" data-top={entry.rank <= 3}>#{entry.rank}</td>
            <td className="lb-person">
              <Link to="/w/$id" params={{ id: entry.id }}>{entry.name}</Link>
              <span>{agentSummary(entry.agents)}</span>
              <span className="lb-narrow">{formatDays(entry.days)}</span>
            </td>
            <td className="lb-num lb-wide">{formatDays(entry.days)}</td>
            <td className="lb-num lb-wide">{formatCount(entry.sessions)}</td>
            <td className="lb-num lb-wide">{formatCost(entry.cost)}</td>
            <td className="lb-num lb-tokens" title={formatCount(entry.tokens)}>{formatTokens(entry.tokens)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
