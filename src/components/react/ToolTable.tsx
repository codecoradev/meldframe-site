import { useMemo, useState } from 'react';
import { batchLimit, summarize, tools, type ToolSchemaProperty } from '../../lib/tools';
import { toolTableClasses as c } from './tool-table-classes';

const FILTERS = ['all', 'read', 'change', 'delete'] as const;
type TierFilter = (typeof FILTERS)[number];

function paramType(prop: ToolSchemaProperty): string {
  if (Array.isArray(prop.enum) && prop.enum.length > 0) return prop.enum.join(' | ');
  return (Array.isArray(prop.type) ? prop.type : [prop.type ?? 'value']).join(' | ');
}

/** Searchable, tier-filterable list of the MCP tools; each row expands to its parameters. */
export default function ToolTable() {
  const [query, setQuery] = useState('');
  const [tier, setTier] = useState<TierFilter>('all');
  const [open, setOpen] = useState<string | null>(null);

  const counts = useMemo(() => {
    const result: Record<TierFilter, number> = { all: tools.length, read: 0, change: 0, delete: 0 };
    for (const tool of tools) {
      if (tool.tier === 'read' || tool.tier === 'change' || tool.tier === 'delete') {
        result[tool.tier] += 1;
      }
    }
    return result;
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return tools.filter((tool) => {
      if (tier !== 'all' && tool.tier !== tier) return false;
      if (!needle) return true;
      const params = Object.keys(tool.inputSchema?.properties ?? {}).join(' ');
      return `${tool.name} ${tool.description} ${params}`.toLowerCase().includes(needle);
    });
  }, [query, tier]);

  return (
    <div className={c.root}>
      <div className={c.controls}>
        <label className={c.field} htmlFor="mf-tool-search">
          <span className="sr-only">Search tools</span>
          <input
            id="mf-tool-search"
            type="search"
            className={c.search}
            placeholder="Search tools or parameters…"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className={c.filters} role="group" aria-label="Filter by risk tier">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`${c.filter}${tier === filter ? ` ${c.filterActive}` : ''}`}
              aria-pressed={tier === filter}
              onClick={() => setTier(filter)}
            >
              {filter}
              <span className={c.count}>{counts[filter]}</span>
            </button>
          ))}
        </div>
      </div>

      <p className={c.meta} aria-live="polite">
        <span>
          Showing <strong className={c.strong}>{visible.length}</strong> of{' '}
          <strong className={c.strong}>{tools.length}</strong> tools
        </span>
        <span>
          batch limit <strong className={c.strong}>{batchLimit}</strong> commands
        </span>
      </p>

      {visible.length === 0 ? (
        <p className={c.empty}>No tools match this search.</p>
      ) : (
        <ul className={c.list}>
          {visible.map((tool, index) => {
            const isOpen = open === tool.name;
            const params = Object.entries(tool.inputSchema?.properties ?? {}).filter(
              (entry): entry is [string, ToolSchemaProperty] => entry[1] !== undefined
            );
            const required = new Set(tool.inputSchema?.required ?? []);
            const panelId = `mf-tool-params-${tool.name}`;

            return (
              <li key={tool.name} className={`${c.item}${isOpen ? ` ${c.itemOpen}` : ''}`}>
                <div className={c.row}>
                  <span className={c.index} aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <a className={c.name} href={`#${tool.name}`}>
                    {tool.name}
                  </a>
                  <span className={`${c.tier} mf-tier-${tool.tier}`}>{tool.tier}</span>
                  <span className={c.summary}>{summarize(tool.description)}</span>
                  <button
                    type="button"
                    className={c.toggle}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    aria-label={`${isOpen ? 'Hide' : 'Show'} parameters of ${tool.name}`}
                    onClick={() => setOpen(isOpen ? null : tool.name)}
                  >
                    <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
                  </button>
                </div>
                <div id={panelId} className={c.detail} hidden={!isOpen}>
                  <div className={c.detailInner}>
                    {params.length === 0 ? (
                      <p className={c.noParams}>Takes no parameters.</p>
                    ) : (
                      <dl className={c.params}>
                        {params.map(([name, schema]) => (
                          <div key={name}>
                            <dt className={c.paramName}>
                              <code className={c.paramCode}>{name}</code>
                              <span className={c.paramType}>{paramType(schema)}</span>
                              {required.has(name) && <span className={c.paramReq}>required</span>}
                            </dt>
                            {schema.description && (
                              <dd className={c.paramDesc}>{schema.description}</dd>
                            )}
                          </div>
                        ))}
                      </dl>
                    )}
                    <a className={c.link} href={`#${tool.name}`}>
                      Full tool text ↓
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
