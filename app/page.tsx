"use client";

import React, { useState, useEffect, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';

const DynamicMap = dynamic(() => import('@/components/DynamicMap'), { 
  ssr: false,
  loading: () => <div className="w-full h-full bg-surface-container-high flex items-center justify-center font-code text-secondary animate-pulse">Loading Map Engine...</div>
});

interface PincodeData {
  pincode: string;
  area: string;
  district: string;
  lat: number;
  lng: number;
  taluk: string;
  division: string;
}

function PincodeAppContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get('q') || '';
  const isMapMode = searchParams.get('map') === '1';

  const [view, setView] = useState<'DASHBOARD' | 'LOADING' | 'RESULTS' | 'ERROR' | 'NO_RESULTS' | 'MAP'>('DASHBOARD');
  const [query, setQuery] = useState(urlQuery);
  const [results, setResults] = useState<PincodeData[]>([]);
  const [allPincodes, setAllPincodes] = useState<PincodeData[]>([]);
  const [suggestions, setSuggestions] = useState<PincodeData[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedArea, setSelectedArea] = useState<PincodeData | null>(null);

  // Sync internal query state when URL changes
  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  // Handle MAP mode
  useEffect(() => {
    if (isMapMode) {
      setView('MAP');
      setSelectedArea(null);
      if (allPincodes.length === 0) {
        fetch('/api/pincodes').then(r => r.json()).then((data: PincodeData[]) => {
          setAllPincodes(data);
        });
      }
    }
  }, [isMapMode]);

  // Execute search when URL changes
  useEffect(() => {
    if (isMapMode) return; // skip search in map mode
    const executeSearch = async () => {
      if (!urlQuery.trim()) {
        setView('DASHBOARD');
        setResults([]);
        return;
      }
      
      setView('LOADING');
      
      try {
        const res = await fetch(`/api/pincodes?q=${encodeURIComponent(urlQuery)}`);
        if (!res.ok) throw new Error('Failed to fetch');
        const data: PincodeData[] = await res.json();
        
        if (data.length === 0) {
          setView('NO_RESULTS');
        } else {
          setResults(data);
          setView('RESULTS');
        }
      } catch (err) {
        setView('ERROR');
      }
    };

    executeSearch();
  }, [urlQuery, isMapMode]);

  // Handle autocomplete suggestions
  useEffect(() => {
    // Only fetch suggestions if query is different from the currently executing URL query
    // and if there's enough characters typed
    if (query.trim().length > 0 && query !== urlQuery) {
      const fetchSuggestions = async () => {
        try {
          const res = await fetch(`/api/pincodes?q=${encodeURIComponent(query)}`);
          if (res.ok) {
            const data = await res.json();
            setSuggestions(data.slice(0, 5));
          }
        } catch (e) {}
      };
      const debounce = setTimeout(fetchSuggestions, 300);
      return () => clearTimeout(debounce);
    } else {
      setSuggestions([]);
    }
  }, [query, urlQuery]);

  const handleSearchSubmit = (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setIsDropdownOpen(false);
    router.push(`/?q=${encodeURIComponent(searchQuery)}`);
  };

  const handleSuggestionClick = (suggestion: PincodeData) => {
    setQuery(suggestion.area);
    setIsDropdownOpen(false);
    router.push(`/?q=${encodeURIComponent(suggestion.area)}`);
  };

  const handleClearSearch = () => {
    setQuery('');
    setSelectedArea(null);
    router.push('/');
  };

  const handleViewMap = () => {
    router.push('/?map=1');
  };

  return (
    <>
      {view === 'DASHBOARD' && (
        <main className="flex-grow w-full max-w-container-max mx-auto px-md py-xl flex flex-col items-center">
          <section className="w-full max-w-2xl flex flex-col items-center mb-xl">
            <h1 className="font-headline-lg text-headline-lg text-primary mb-md text-center tracking-tighter">Data Exploration</h1>
            
            <div className="flex w-full border-b border-surface-container-high mb-lg">
              <button className="flex-1 pb-xs font-label-md text-label-md text-primary border-b-2 border-primary font-bold text-center uppercase tracking-widest">Search Query</button>
            </div>
            
            <div className="w-full flex space-x-sm">
              <div className="relative flex-grow">
                <input 
                  type="text" 
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setIsDropdownOpen(true); }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSearchSubmit(query);
                    }
                  }}
                  className="w-full bg-surface-container-lowest border border-primary px-sm py-sm font-body-lg text-body-lg text-primary placeholder:text-secondary focus:outline-none focus:border-primary focus:ring-0 rounded-none transition-all focus:border-b-4" 
                  placeholder="Enter Area Name or Pincode (e.g. 560001)"
                />
                <span className="material-symbols-outlined absolute right-sm top-1/2 transform -translate-y-1/2 text-primary">search</span>
                
                {isDropdownOpen && suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-xs bg-surface-container-lowest border border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-50">
                    {suggestions.map((s, idx) => (
                      <div 
                        key={`dash-${s.pincode}-${idx}`} 
                        onClick={() => handleSuggestionClick(s)} 
                        className="p-sm border-b last:border-b-0 border-surface-container hover:bg-surface-bright cursor-pointer flex justify-between items-center group"
                      >
                        <span className="font-headline-sm text-headline-sm text-primary group-hover:translate-x-1 transition-transform">{s.area}</span>
                        <span className="font-code text-code text-secondary bg-surface-container px-xs py-base border border-surface-container-high group-hover:border-primary transition-colors">{s.pincode}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button 
                onClick={() => handleSearchSubmit(query)}
                className="bg-primary text-on-primary border border-primary px-lg py-sm font-label-md text-label-md hover:bg-surface-tint transition-colors rounded-none whitespace-nowrap cursor-pointer uppercase tracking-widest font-bold"
              >
                EXECUTE QUERY
              </button>
            </div>
          </section>

          <section className="w-full max-w-container-max">
            {/* View on Map CTA */}
            <div className="w-full flex items-center justify-between border border-primary p-md mb-lg bg-primary text-on-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] group cursor-pointer hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.2)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all" onClick={handleViewMap}>
              <div className="flex items-center gap-sm">
                <span className="material-symbols-outlined text-[32px]">map</span>
                <div>
                  <p className="font-headline-sm text-on-primary font-bold uppercase tracking-widest">Open Live Map</p>
                  <p className="font-code text-code text-on-primary opacity-70 mt-base">Browse all Bangalore pincodes on interactive map</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-[32px] text-on-primary group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>

            <div className="flex items-center justify-between border-b border-primary pb-xs mb-lg">
              <h2 className="font-headline-sm text-headline-sm text-primary uppercase tracking-widest">Recent Queries</h2>
              <button className="font-label-md text-label-md text-secondary hover:text-primary transition-colors cursor-pointer uppercase tracking-widest">CLEAR HISTORY</button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md">
              <div onClick={() => handleSearchSubmit('560001')} className="bg-surface-container-lowest border border-primary p-md hover:bg-surface-bright transition-colors cursor-pointer group shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-[2px] hover:-translate-x-[2px]">
                <div className="flex justify-between items-start mb-sm border-b border-surface-container pb-sm">
                  <div>
                    <span className="font-code text-code text-secondary block mb-base">Query ID: Q-8821</span>
                    <h3 className="font-headline-md text-headline-md text-primary font-bold">560001</h3>
                  </div>
                  <span className="material-symbols-outlined text-secondary group-hover:text-primary transition-colors">arrow_forward</span>
                </div>
                <div className="flex space-x-xs">
                  <span className="border border-primary px-xs py-base font-label-md text-label-md text-primary rounded-none bg-surface-bright">Central</span>
                  <span className="border border-primary px-xs py-base font-label-md text-label-md text-primary rounded-none bg-surface-bright">Commercial</span>
                </div>
              </div>

              <div onClick={() => handleSearchSubmit('Koramangala')} className="bg-surface-container-lowest border border-primary p-md hover:bg-surface-bright transition-colors cursor-pointer group shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-[2px] hover:-translate-x-[2px]">
                <div className="flex justify-between items-start mb-sm border-b border-surface-container pb-sm">
                  <div>
                    <span className="font-code text-code text-secondary block mb-base">Query ID: Q-8820</span>
                    <h3 className="font-headline-md text-headline-md text-primary font-bold">Koramangala</h3>
                  </div>
                  <span className="material-symbols-outlined text-secondary group-hover:text-primary transition-colors">arrow_forward</span>
                </div>
                <div className="flex space-x-xs">
                  <span className="border border-primary px-xs py-base font-label-md text-label-md text-primary rounded-none bg-surface-bright">South-East</span>
                  <span className="border border-primary px-xs py-base font-label-md text-label-md text-primary rounded-none bg-surface-bright">Mixed Use</span>
                </div>
              </div>

              <div onClick={() => handleSearchSubmit('560038')} className="bg-surface-container-lowest border border-primary p-md hover:bg-surface-bright transition-colors cursor-pointer group shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-[2px] hover:-translate-x-[2px]">
                <div className="flex justify-between items-start mb-sm border-b border-surface-container pb-sm">
                  <div>
                    <span className="font-code text-code text-secondary block mb-base">Query ID: Q-8819</span>
                    <h3 className="font-headline-md text-headline-md text-primary font-bold">560038</h3>
                  </div>
                  <span className="material-symbols-outlined text-secondary group-hover:text-primary transition-colors">arrow_forward</span>
                </div>
                <div className="flex space-x-xs">
                  <span className="border border-primary px-xs py-base font-label-md text-label-md text-primary rounded-none bg-surface-bright">Indiranagar</span>
                  <span className="border border-primary px-xs py-base font-label-md text-label-md text-primary rounded-none bg-surface-bright">Residential</span>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {view === 'LOADING' && (
        <main className="flex-grow w-full max-w-container-max mx-auto px-md py-lg flex justify-center items-center">
          <section className="flex flex-col gap-md border border-primary bg-surface-container-lowest p-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none w-full max-w-2xl">
            <div className="border-b border-surface-container pb-sm mb-xs">
              <h2 className="font-headline-sm text-headline-sm text-primary uppercase tracking-widest font-bold">Status: Executing</h2>
              <p className="font-code text-code text-secondary mt-base blink-animation">Retrieving Data from Network...</p>
            </div>
            <div className="flex flex-col gap-sm animate-pulse">
              <div className="w-full h-48 bg-surface-container border border-surface-container-high"></div>
              <div className="flex justify-between items-center border-b border-surface-container pb-xs">
                <div className="h-4 w-1/3 bg-surface-container"></div>
                <div className="h-4 w-1/4 bg-surface-container"></div>
              </div>
              <div className="flex justify-between items-center border-b border-surface-container pb-xs">
                <div className="h-4 w-1/2 bg-surface-container"></div>
                <div className="h-4 w-1/5 bg-surface-container"></div>
              </div>
            </div>
            <style>{`.blink-animation { animation: blinker 1s linear infinite; } @keyframes blinker { 50% { opacity: 0; } }`}</style>
          </section>
        </main>
      )}

      {view === 'NO_RESULTS' && (
        <main className="flex-grow w-full max-w-container-max mx-auto px-md py-lg flex justify-center items-center">
          <section className="flex flex-col justify-center items-center gap-md border border-primary bg-surface-container-lowest p-xl rounded-none text-center h-full min-h-[400px] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] w-full max-w-2xl">
            <span className="material-symbols-outlined text-headline-lg font-headline-lg text-primary mb-sm" style={{ fontSize: '48px' }}>search_off</span>
            <h2 className="font-headline-md text-headline-md text-primary tracking-tighter font-bold">NO RESULTS FOUND</h2>
            <p className="font-body-md text-body-md text-secondary max-w-[300px]">The requested pincode or area ("{urlQuery}") does not exist in our current utility dataset for Bangalore.</p>
            <div className="mt-md w-full max-w-[200px]">
              <button onClick={handleClearSearch} className="w-full bg-surface-container-lowest text-primary font-label-md text-label-md py-sm px-sm border border-primary hover:bg-surface-bright transition-colors flex items-center justify-center gap-xs uppercase tracking-widest shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:translate-x-[1px]">
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>arrow_back</span>
                Clear Search
              </button>
            </div>
          </section>
        </main>
      )}

      {view === 'ERROR' && (
        <main className="flex-grow w-full max-w-container-max mx-auto px-md py-lg flex justify-center items-center">
          <section className="flex flex-col justify-center items-center gap-md border border-primary bg-surface-bright p-xl rounded-none text-center h-full min-h-[400px] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] w-full max-w-2xl">
            <span className="material-symbols-outlined text-error font-headline-lg mb-sm" style={{ fontSize: '48px' }}>cloud_off</span>
            <h2 className="font-headline-md text-headline-md text-primary tracking-tighter font-bold">CONNECTION ERROR</h2>
            <p className="font-body-md text-body-md text-secondary max-w-[300px]">Unable to connect to the primary API endpoint. Please verify your network connection or try again later.</p>
            <div className="mt-md w-full max-w-[200px]">
              <button onClick={() => handleSearchSubmit(urlQuery)} className="w-full bg-primary text-on-primary font-label-md text-label-md py-sm px-sm border border-primary hover:bg-surface-tint hover:text-on-primary transition-colors flex items-center justify-center gap-xs uppercase tracking-widest shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>refresh</span>
                Retry Connection
              </button>
            </div>
            <div className="mt-sm font-code text-code text-on-primary-container p-sm bg-surface-container-high border border-surface-container w-full max-w-[300px] overflow-hidden text-left">
              <code>ERR_CONN_REFUSED: 503</code>
            </div>
          </section>
        </main>
      )}

      {view === 'RESULTS' && (
        <main className="flex-1 flex flex-col md:flex-row w-full h-full relative overflow-hidden bg-surface-container-lowest">
          <aside className="w-full md:w-[450px] flex-shrink-0 bg-surface-container-lowest border-b md:border-b-0 md:border-r border-primary flex flex-col h-[600px] md:h-full overflow-y-auto z-20">
            <div className="p-md border-b border-primary bg-surface-bright flex flex-col gap-xs sticky top-0 z-10">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="font-headline-sm text-headline-sm font-bold text-primary uppercase tracking-tighter">Query Results</h2>
                  <p className="font-body-md text-body-md text-secondary mt-base">"{urlQuery}" • {results.length} matched node(s)</p>
                </div>
                <button onClick={handleClearSearch} aria-label="Close details" className="border border-primary bg-surface-container-lowest p-xs hover:bg-surface-container transition-colors cursor-pointer">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
            </div>

            <div className="p-md flex flex-col gap-lg">
              {results.map((res, idx) => (
                <section key={idx} className="flex flex-col gap-xs">
                  <h3 className="font-label-md text-label-md text-secondary uppercase tracking-widest bg-surface-container px-xs py-base border border-primary inline-block self-start shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] mb-xs">Node {idx + 1}</h3>
                  <div className="grid grid-cols-2 border border-primary bg-surface-container-lowest shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <div className="p-sm border-b border-primary col-span-2 bg-surface-bright flex justify-between items-center">
                      <span className="font-headline-md text-primary font-bold truncate">{res.area}</span>
                      <span className="font-code text-code font-bold bg-primary text-on-primary px-xs py-base">{res.pincode}</span>
                    </div>
                    <div className="p-sm border-r border-b border-primary">
                      <span className="font-label-md text-label-md text-secondary block mb-base uppercase tracking-widest">District</span>
                      <span className="font-body-md text-primary font-medium block truncate">{res.district}</span>
                    </div>
                    <div className="p-sm border-b border-primary">
                      <span className="font-label-md text-label-md text-secondary block mb-base uppercase tracking-widest">Taluk</span>
                      <span className="font-body-md text-primary font-medium block truncate">{res.taluk}</span>
                    </div>
                    <div className="p-sm border-r border-b border-primary">
                      <span className="font-label-md text-label-md text-secondary block mb-base uppercase tracking-widest">Division</span>
                      <span className="font-body-md text-primary font-medium block truncate">{res.division}</span>
                    </div>
                    <div className="p-sm border-b border-primary">
                      <span className="font-label-md text-label-md text-secondary block mb-base uppercase tracking-widest">Coordinates</span>
                      <span className="font-code text-code text-primary font-medium block truncate">{res.lat.toFixed(4)}, {res.lng.toFixed(4)}</span>
                    </div>
                    <div
                      className="p-sm col-span-2 flex justify-between items-center hover:bg-surface-bright transition-colors cursor-pointer group border-t border-primary"
                      onClick={() => window.open(`https://www.google.com/maps/search/${encodeURIComponent(res.area + ' Bangalore')}/@${res.lat},${res.lng},15z`, '_blank')}
                    >
                      <div className="flex items-center gap-sm">
                        <span className="material-symbols-outlined text-secondary">open_in_new</span>
                        <span className="font-body-md text-primary">View on Google Maps</span>
                      </div>
                      <span className="material-symbols-outlined text-primary group-hover:translate-x-1 transition-transform">arrow_forward</span>
                    </div>
                  </div>
                </section>
              ))}
            </div>
          </aside>

          <section className="flex-1 relative bg-surface-container flex flex-col h-[500px] md:h-full border-t md:border-t-0 border-primary">
            <div className="absolute inset-0 z-0">
              <DynamicMap
                locations={results}
                onAreaDoubleClick={(area) => setSelectedArea(area)}
              />
            </div>

            {/* Double-click detail panel */}
            {selectedArea && (
              <div className="absolute bottom-md left-md z-20 bg-surface-container-lowest border border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] w-72 animate-in">
                <div className="p-sm bg-surface-bright border-b border-primary flex justify-between items-center">
                  <div>
                    <span className="font-label-md text-label-md text-secondary uppercase tracking-widest block">Selected Area</span>
                    <span className="font-headline-sm text-primary font-bold">{selectedArea.area}</span>
                  </div>
                  <button onClick={() => setSelectedArea(null)} className="border border-primary p-base hover:bg-surface-container transition-colors cursor-pointer">
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </div>
                <div className="grid grid-cols-2">
                  <div className="p-sm border-r border-b border-primary">
                    <span className="font-label-md text-label-md text-secondary block mb-base uppercase tracking-widest" style={{fontSize:'10px'}}>Pincode</span>
                    <span className="font-code text-code font-bold bg-primary text-on-primary px-xs py-base inline-block">{selectedArea.pincode}</span>
                  </div>
                  <div className="p-sm border-b border-primary">
                    <span className="font-label-md text-label-md text-secondary block mb-base uppercase tracking-widest" style={{fontSize:'10px'}}>District</span>
                    <span className="font-body-md text-primary font-medium block">{selectedArea.district}</span>
                  </div>
                  <div className="p-sm border-r border-b border-primary">
                    <span className="font-label-md text-label-md text-secondary block mb-base uppercase tracking-widest" style={{fontSize:'10px'}}>Taluk</span>
                    <span className="font-body-md text-primary font-medium block truncate">{selectedArea.taluk}</span>
                  </div>
                  <div className="p-sm border-b border-primary">
                    <span className="font-label-md text-label-md text-secondary block mb-base uppercase tracking-widest" style={{fontSize:'10px'}}>Division</span>
                    <span className="font-body-md text-primary font-medium block truncate">{selectedArea.division}</span>
                  </div>
                  <div className="p-sm col-span-2">
                    <span className="font-label-md text-label-md text-secondary block mb-base uppercase tracking-widest" style={{fontSize:'10px'}}>Coordinates</span>
                    <span className="font-code text-code text-primary">{selectedArea.lat.toFixed(4)}, {selectedArea.lng.toFixed(4)}</span>
                  </div>
                </div>
              </div>
            )}
            
            <div className="absolute top-md left-md right-md md:left-md md:right-auto md:w-[400px] z-10">
              <div className="bg-surface-container-lowest border border-primary flex items-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] focus-within:translate-y-[-1px] focus-within:translate-x-[-1px] focus-within:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all relative">
                <span className="material-symbols-outlined p-sm text-primary">search</span>
                <input 
                  type="text" 
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setIsDropdownOpen(true); }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSearchSubmit(query);
                    }
                  }}
                  className="flex-1 bg-transparent border-none focus:ring-0 font-code text-code text-primary placeholder:text-secondary px-0 py-sm outline-none" 
                  placeholder="Filter nodes..." 
                />
                <button onClick={() => handleSearchSubmit(query)} className="p-sm text-secondary hover:text-primary border-l border-primary hover:bg-surface-container transition-colors cursor-pointer">
                  <span className="material-symbols-outlined">filter_list</span>
                </button>

                {isDropdownOpen && suggestions.length > 0 && (
                  <div className="absolute top-[100%] left-[-1px] right-[-1px] mt-xs bg-surface-container-lowest border border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-50">
                    {suggestions.map((s, idx) => (
                      <div 
                        key={`res-${s.pincode}-${idx}`} 
                        onClick={() => handleSuggestionClick(s)} 
                        className="p-sm border-b last:border-b-0 border-surface-container hover:bg-surface-bright cursor-pointer flex justify-between items-center group"
                      >
                        <span className="font-headline-sm text-headline-sm text-primary group-hover:translate-x-1 transition-transform">{s.area}</span>
                        <span className="font-code text-code text-secondary bg-surface-container px-xs py-base border border-surface-container-high group-hover:border-primary transition-colors">{s.pincode}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="absolute top-md right-md z-10 hidden md:flex border border-primary bg-surface-container-lowest shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <button className="px-sm py-xs font-label-md text-label-md uppercase tracking-widest text-primary hover:bg-surface-bright transition-colors border-r border-primary flex items-center gap-xs cursor-pointer">
                <span className="material-symbols-outlined text-[16px]">table_chart</span> Data
              </button>
              <button className="px-sm py-xs font-label-md text-label-md uppercase tracking-widest bg-primary text-on-primary flex items-center gap-xs cursor-default">
                <span className="material-symbols-outlined text-[16px]">map</span> Map
              </button>
            </div>
          </section>
        </main>
      )}

      {view === 'MAP' && (
        <main className="flex-1 relative w-full h-full">
          {/* Full-screen map */}
          <div className="absolute inset-0 z-0">
            <DynamicMap
              locations={allPincodes}
              onAreaDoubleClick={(area) => setSelectedArea(area)}
            />
          </div>

          {/* Header bar over map */}
          <div className="absolute top-md left-md z-10 flex items-center gap-sm">
            <button
              onClick={() => router.push('/')}
              className="bg-surface-container-lowest border border-primary px-sm py-xs flex items-center gap-xs font-label-md text-label-md uppercase tracking-widest hover:bg-surface-bright transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Dashboard
            </button>
            <div className="bg-surface-container-lowest border border-primary px-sm py-xs font-code text-code text-secondary shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              {allPincodes.length} nodes loaded · Double-click a pin for details
            </div>
          </div>

          {/* Double-click detail panel */}
          {selectedArea && (
            <div className="absolute bottom-md left-md z-20 bg-surface-container-lowest border border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] w-80">
              <div className="p-sm bg-primary border-b border-primary flex justify-between items-center">
                <div>
                  <span className="font-label-md text-on-primary opacity-70 uppercase tracking-widest block" style={{fontSize:'10px'}}>Selected Node</span>
                  <span className="font-headline-sm text-on-primary font-bold">{selectedArea.area}</span>
                </div>
                <button onClick={() => setSelectedArea(null)} className="border border-on-primary p-base hover:bg-on-primary hover:text-primary transition-colors cursor-pointer">
                  <span className="material-symbols-outlined text-on-primary text-[18px]">close</span>
                </button>
              </div>
              <div className="grid grid-cols-2">
                <div className="p-sm border-r border-b border-primary">
                  <span className="font-label-md text-label-md text-secondary block mb-base uppercase tracking-widest" style={{fontSize:'10px'}}>Pincode</span>
                  <span className="font-code text-code font-bold bg-primary text-on-primary px-xs py-base inline-block">{selectedArea.pincode}</span>
                </div>
                <div className="p-sm border-b border-primary">
                  <span className="font-label-md text-label-md text-secondary block mb-base uppercase tracking-widest" style={{fontSize:'10px'}}>District</span>
                  <span className="font-body-md text-primary font-medium block">{selectedArea.district}</span>
                </div>
                <div className="p-sm border-r border-b border-primary">
                  <span className="font-label-md text-label-md text-secondary block mb-base uppercase tracking-widest" style={{fontSize:'10px'}}>Taluk</span>
                  <span className="font-body-md text-primary font-medium block truncate">{selectedArea.taluk}</span>
                </div>
                <div className="p-sm border-b border-primary">
                  <span className="font-label-md text-label-md text-secondary block mb-base uppercase tracking-widest" style={{fontSize:'10px'}}>Division</span>
                  <span className="font-body-md text-primary font-medium block truncate">{selectedArea.division}</span>
                </div>
                <div className="p-sm col-span-2 border-b border-primary">
                  <span className="font-label-md text-label-md text-secondary block mb-base uppercase tracking-widest" style={{fontSize:'10px'}}>Coordinates</span>
                  <span className="font-code text-code text-primary">{selectedArea.lat.toFixed(4)}, {selectedArea.lng.toFixed(4)}</span>
                </div>
                <div className="p-sm col-span-2">
                  <button
                    onClick={() => { handleSearchSubmit(selectedArea.pincode); }}
                    className="w-full bg-primary text-on-primary font-label-md text-label-md py-xs px-sm border border-primary flex items-center justify-center gap-xs uppercase tracking-widest hover:bg-surface-tint transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">search</span>
                    Search This Pincode
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      )}
    </>
  );
}

export default function PincodeApp() {
  return (
    <Suspense fallback={<div className="w-full h-screen flex items-center justify-center font-code text-primary animate-pulse">Initializing Data Explorer...</div>}>
      <PincodeAppContent />
    </Suspense>
  );
}
