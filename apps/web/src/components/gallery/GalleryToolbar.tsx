type SortKey = 'newest' | 'popular';

type GalleryToolbarProps = {
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
  agentFilter: string;
  onAgentFilterChange: (value: string) => void;
  archetypeFilter: string;
  onArchetypeFilterChange: (value: string) => void;
  agents: string[];
  archetypes: string[];
  resultCount: number;
};

export function GalleryToolbar({
  sort,
  onSortChange,
  agentFilter,
  onAgentFilterChange,
  archetypeFilter,
  onArchetypeFilterChange,
  agents,
  archetypes,
  resultCount,
}: GalleryToolbarProps) {
  return (
    <div className="gallery-toolbar-wrap">
      <div className="gallery-toolbar">
        <div className="gallery-toolbar-group">
          <label htmlFor="gallery-sort">Sort</label>
          <select id="gallery-sort" value={sort} onChange={(e) => onSortChange(e.target.value as SortKey)}>
            <option value="newest">Newest</option>
            <option value="popular">Popular</option>
          </select>
        </div>
        <div className="gallery-toolbar-group">
          <label htmlFor="gallery-agent">Agent</label>
          <select id="gallery-agent" value={agentFilter} onChange={(e) => onAgentFilterChange(e.target.value)}>
            <option value="">All agents</option>
            {agents.map((agent) => (
              <option key={agent} value={agent}>
                {agent}
              </option>
            ))}
          </select>
        </div>
        <div className="gallery-toolbar-group">
          <label htmlFor="gallery-archetype">Archetype</label>
          <select
            id="gallery-archetype"
            value={archetypeFilter}
            onChange={(e) => onArchetypeFilterChange(e.target.value)}
          >
            <option value="">All archetypes</option>
            {archetypes.map((archetype) => (
              <option key={archetype} value={archetype}>
                {archetype}
              </option>
            ))}
          </select>
        </div>
        <p className="gallery-toolbar-count">{resultCount} stories</p>
      </div>
    </div>
  );
}

export type { SortKey };