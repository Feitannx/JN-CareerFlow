import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  X,
  BriefcaseBusiness,
  CalendarDays,
  StickyNote,
  ArrowUpRight,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import {
  getGlobalSearchData,
  searchGlobalData,
  type GlobalSearchData,
  type GlobalSearchResult,
} from "../../services/globalSearchService";

import "../../styles/GlobalSearch.css";

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

const categoryDetails = {
  application: {
    label: "Applications",
    icon: BriefcaseBusiness,
  },
  interview: {
    label: "Interviews",
    icon: CalendarDays,
  },
  note: {
    label: "Notes",
    icon: StickyNote,
  },
};

function GlobalSearch({ isOpen, onClose }: GlobalSearchProps) {
  const navigate = useNavigate();

  const inputRef = useRef<HTMLInputElement>(null);
  const hasRequestedData = useRef(false);

  const [query, setQuery] = useState("");
  const [searchData, setSearchData] = useState<GlobalSearchData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  // Load search data when the panel opens.
  useEffect(() => {
    if (!isOpen || searchData || hasRequestedData.current) {
      return;
    }

    let isMounted = true;

    const loadSearchData = async () => {
      hasRequestedData.current = true;
      setIsLoading(true);
      setError("");

      try {
        const data = await getGlobalSearchData();

        if (isMounted) {
          setSearchData(data);
        }
      } catch {
        if (isMounted) {
          setError("We couldn't load your career data. Please try again.");
        }

        hasRequestedData.current = false;
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadSearchData();

    return () => {
      isMounted = false;
    };
  }, [isOpen, searchData, retryKey]);

  // Focus the input whenever the panel opens.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const focusInput = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    return () => {
      window.clearTimeout(focusInput);
    };
  }, [isOpen]);

  // Close the panel with Escape.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Filter the already-loaded data locally.
  const results = useMemo(() => {
    if (!searchData || !query.trim()) {
      return [];
    }

    return searchGlobalData(query, searchData);
  }, [query, searchData]);

  // Organize results into categories.
  const groupedResults = useMemo(() => {
    return {
      application: results.filter((result) => result.type === "application"),
      interview: results.filter((result) => result.type === "interview"),
      note: results.filter((result) => result.type === "note"),
    };
  }, [results]);

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  const handleSelectResult = (result: GlobalSearchResult) => {
    handleClose();
    navigate(result.path);
  };

  // Reset the request flag so another request can be made.
  const handleRetry = () => {
    hasRequestedData.current = false;
    setSearchData(null);
    setError("");
    setRetryKey((previous) => previous + 1);
  };

  if (!isOpen) {
    return null;
  }

  const hasResults = results.length > 0;
  const hasQuery = query.trim().length > 0;

  return (
    <div
      className="global-search-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <section
        className="global-search-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Search CareerFlow"
      >
        {/* Search Header */}
        <div className="global-search-header">
          <div className="global-search-input-wrapper">
            <Search size={21} className="global-search-input-icon" />

            <input
              ref={inputRef}
              type="text"
              className="global-search-input"
              placeholder="Search applications, interviews, notes..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search your career data"
              autoComplete="off"
            />

            {query && (
              <button
                type="button"
                className="global-search-clear"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                title="Clear search"
              >
                <X size={17} />
              </button>
            )}
          </div>

          <button
            type="button"
            className="global-search-close"
            onClick={handleClose}
            aria-label="Close search"
            title="Close search"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search Content */}
        <div className="global-search-content">
          {isLoading && (
            <div className="global-search-state">
              <LoaderCircle size={27} className="global-search-spinner" />

              <h3>Loading your career data</h3>

              <p>Getting your applications, interviews, and notes ready.</p>
            </div>
          )}

          {!isLoading && error && (
            <div className="global-search-state">
              <div className="global-search-state-icon error">
                <AlertCircle size={25} />
              </div>

              <h3>Something went wrong</h3>

              <p>{error}</p>

              <button
                type="button"
                className="global-search-retry"
                onClick={handleRetry}
              >
                Try again
              </button>
            </div>
          )}

          {!isLoading && !error && searchData && !hasQuery && (
            <div className="global-search-state">
              <div className="global-search-state-icon">
                <Search size={25} />
              </div>

              <h3>Search your career journey</h3>

              <p>
                Find applications, interview details, and notes in one place.
              </p>

              <div className="global-search-categories">
                <span>
                  <BriefcaseBusiness size={15} />
                  Applications
                </span>

                <span>
                  <CalendarDays size={15} />
                  Interviews
                </span>

                <span>
                  <StickyNote size={15} />
                  Notes
                </span>
              </div>
            </div>
          )}

          {!isLoading && !error && searchData && hasQuery && !hasResults && (
            <div className="global-search-state">
              <div className="global-search-state-icon">
                <Search size={25} />
              </div>

              <h3>No results found</h3>

              <p>
                We couldn't find anything matching "{query.trim()}". Try another
                keyword.
              </p>
            </div>
          )}

          {!isLoading && !error && hasResults && (
            <div className="global-search-results">
              <div className="global-search-results-summary">
                <span>
                  Search results for <strong>"{query.trim()}"</strong>
                </span>

                <span className="global-search-result-count">
                  {results.length} {results.length === 1 ? "result" : "results"}
                </span>
              </div>

              {(
                Object.keys(categoryDetails) as Array<
                  keyof typeof categoryDetails
                >
              ).map((type) => {
                const categoryResults = groupedResults[type];
                const category = categoryDetails[type];
                const CategoryIcon = category.icon;

                if (categoryResults.length === 0) {
                  return null;
                }

                return (
                  <div className="global-search-group" key={type}>
                    <div className="global-search-group-heading">
                      <div className="global-search-group-title">
                        <CategoryIcon size={16} />
                        <h3>{category.label}</h3>
                      </div>

                      <span>{categoryResults.length}</span>
                    </div>

                    <div className="global-search-group-items">
                      {categoryResults.map((result) => (
                        <button
                          type="button"
                          className="global-search-result"
                          key={`${result.type}-${result.id}`}
                          onClick={() => handleSelectResult(result)}
                        >
                          <div className="global-search-result-main">
                            <strong>{result.title}</strong>

                            {result.subtitle && (
                              <span className="global-search-result-subtitle">
                                {result.subtitle}
                              </span>
                            )}

                            {result.description && (
                              <span className="global-search-result-description">
                                {result.description}
                              </span>
                            )}
                          </div>

                          <ArrowUpRight
                            size={18}
                            className="global-search-result-arrow"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="global-search-footer">
          <span>
            <kbd>ESC</kbd>
            <span>to close</span>
          </span>

          <span>JN CareerFlow Search</span>
        </div>
      </section>
    </div>
  );
}

export default GlobalSearch;
