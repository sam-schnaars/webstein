import { useState, useEffect } from 'react'
import './SearchEngine.css'

const SearchEngine = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState([])
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [selectedQuery, setSelectedQuery] = useState('')
  const [loadingFiles, setLoadingFiles] = useState(false)
  const [filesLoaded, setFilesLoaded] = useState(0)
  const [totalFilesToCheck, setTotalFilesToCheck] = useState(0)
  const [sortBy, setSortBy] = useState('relevance') // 'most', 'least', 'relevance'

  useEffect(() => {
    loadAllFiles()
  }, [])

  // Re-sort results when sortBy changes
  useEffect(() => {
    if (results.length > 0) {
      const sortedResults = [...results]
      sortedResults.sort((a, b) => {
        if (sortBy === 'most') {
          if (b.matchCount !== a.matchCount) {
            return b.matchCount - a.matchCount
          }
        } else if (sortBy === 'least') {
          if (a.matchCount !== b.matchCount) {
            return a.matchCount - b.matchCount
          }
        } else if (sortBy === 'relevance') {
          if (b.relevance !== a.relevance) {
            return b.relevance - a.relevance
          }
        }
        return a.file.localeCompare(b.file)
      })
      setResults(sortedResults)
    }
  }, [sortBy])

  const loadAllFiles = async () => {
    // Load files from the data directory
    // Since we can't list directory contents in a static site, we try common patterns
    // Add your .txt files to /public/data/ and they'll be discovered automatically
    
    const filePatterns = []
    
    // Try numbered files (file1.txt, file2.txt, etc.) - extended range for your files
    for (let i = 1; i <= 200; i++) {
      filePatterns.push(`/data/file${i}.txt`)
    }
    
    // Try HOUSE_OVERSIGHT files with 6-digit numbers
    // Files range from 010477 to 014622, so we'll check a very tight range
    // Check from 010470 to 014630 to cover existing files with minimal buffer
    for (let i = 10470; i <= 14630; i++) {
      const numStr = String(i).padStart(6, '0')
      filePatterns.push(`/data/HOUSE_OVERSIGHT_${numStr}.txt`)
    }
    
    // Try common naming patterns
    const commonPatterns = [
      'document.txt', 'text.txt', 'data.txt', 'notes.txt',
      'file.txt', 'doc.txt', 'content.txt', 'archive.txt',
      'text1.txt', 'text2.txt', 'text3.txt', 'text4.txt', 'text5.txt',
      'doc1.txt', 'doc2.txt', 'doc3.txt', 'doc4.txt', 'doc5.txt'
    ]
    commonPatterns.forEach(name => {
      filePatterns.push(`/data/${name}`)
    })

    setLoadingFiles(true)
    setTotalFilesToCheck(filePatterns.length)
    setFilesLoaded(0)

    // Helper function to load a single file
    const loadFile = async (filePath) => {
      try {
        const response = await fetch(filePath)
        // Only accept files that return 200 OK
        if (response.ok && response.status === 200) {
          // Check Content-Type to ensure it's a text file (not HTML)
          const contentType = response.headers.get('content-type') || ''
          const isTextFile = contentType.includes('text/plain') || 
                            contentType.includes('text/') ||
                            filePath.endsWith('.txt')
          
          if (!isTextFile && !filePath.endsWith('.txt')) {
            return null
          }
          
          const text = await response.text()
          
          // Reject HTML content (Vite dev server returns index.html for 404s)
          if (text.trim().startsWith('<!doctype html>') || 
              text.trim().startsWith('<!DOCTYPE html>') ||
              text.includes('<html') ||
              text.includes('@vite/client') ||
              text.includes('@react-refresh')) {
            return null
          }
          
          // Only include files with actual content (not empty)
          if (text && text.trim().length > 0) {
            const fileName = filePath.split('/').pop()
            return { name: fileName, path: filePath, content: text }
          }
        }
        return null
      } catch (error) {
        // File doesn't exist or failed to load, skip silently
        return null
      }
    }

    // Process files in batches to avoid overwhelming the browser
    const BATCH_SIZE = 20 // Process 20 files at a time
    const validFiles = []
    const seenPaths = new Set()

    for (let i = 0; i < filePatterns.length; i += BATCH_SIZE) {
      const batch = filePatterns.slice(i, i + BATCH_SIZE)
      const batchPromises = batch.map(loadFile)
      const batchResults = await Promise.all(batchPromises)
      
      batchResults.forEach(file => {
        if (file !== null && file.content && file.content.trim().length > 0) {
          if (!seenPaths.has(file.path)) {
            seenPaths.add(file.path)
            validFiles.push(file)
          }
        }
      })
      
      setFilesLoaded(i + batch.length)
      
      // Small delay between batches to prevent overwhelming the browser
      if (i + BATCH_SIZE < filePatterns.length) {
        await new Promise(resolve => setTimeout(resolve, 50))
      }
    }
    
    // Sort by filename for consistency
    validFiles.sort((a, b) => a.name.localeCompare(b.name))
    
    setFiles(validFiles)
    setLoadingFiles(false)
    console.log(`✓ Loaded ${validFiles.length} file(s) from /data/:`, validFiles.map(f => f.name))
  }

  const performSearch = () => {
    if (!searchQuery.trim()) {
      setResults([])
      setSearched(false)
      return
    }

    setLoading(true)
    setSearched(true)

    setTimeout(() => {
      const query = searchQuery.toLowerCase()
      const fileResults = new Map() // Use Map to group by file

      files.forEach(file => {
        const content = file.content
        const lowerContent = content.toLowerCase()
        
        // Find all occurrences of the query
        let searchIndex = lowerContent.indexOf(query)
        const matchIndices = []
        
        while (searchIndex !== -1) {
          matchIndices.push(searchIndex)
          searchIndex = lowerContent.indexOf(query, searchIndex + 1)
        }

        if (matchIndices.length > 0) {
          // Get preview from the first occurrence
          const firstMatchIndex = matchIndices[0]
          const start = Math.max(0, firstMatchIndex - 200)
          const end = Math.min(content.length, firstMatchIndex + query.length + 200)
          const preview = content.substring(start, end)
          
          // Add ellipsis if not at start/end
          const prefix = start > 0 ? '...' : ''
          const suffix = end < content.length ? '...' : ''

          // Calculate relevance score (occurrences / file length)
          const relevance = content.length > 0 ? matchIndices.length / content.length : 0

          fileResults.set(file.name, {
            file: file.name,
            filePath: file.path,
            fullContent: content,
            matchCount: matchIndices.length,
            matchIndices: matchIndices,
            preview: prefix + preview + suffix,
            query: searchQuery,
            relevance: relevance
          })
        }
      })

      // Convert Map to array
      const searchResults = Array.from(fileResults.values())
      
      // Sort based on selected option
      searchResults.sort((a, b) => {
        if (sortBy === 'most') {
          // Most occurrences first
          if (b.matchCount !== a.matchCount) {
            return b.matchCount - a.matchCount
          }
        } else if (sortBy === 'least') {
          // Least occurrences first
          if (a.matchCount !== b.matchCount) {
            return a.matchCount - b.matchCount
          }
        } else if (sortBy === 'relevance') {
          // Highest relevance first (occurrences / file length)
          if (b.relevance !== a.relevance) {
            return b.relevance - a.relevance
          }
        }
        // If primary sort values are equal, sort by filename
        return a.file.localeCompare(b.file)
      })

      setResults(searchResults)
      setLoading(false)
    }, 300)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      performSearch()
    }
  }

  const highlightMatch = (text, query) => {
    const parts = text.split(new RegExp(`(${query})`, 'gi'))
    return parts.map((part, index) => 
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={index}>{part}</mark>
      ) : (
        part
      )
    )
  }

  const openFileView = (result) => {
    setSelectedFile(result)
    setSelectedQuery(searchQuery)
  }

  const closeFileView = () => {
    setSelectedFile(null)
    setSelectedQuery('')
  }

  return (
    <div className="search-engine">
      <div className="search-header">
        <h1 className="search-title">
          <img 
            src="https://static01.nyt.com/images/2019/07/14/nyregion/14epstein-print/merlin_157799289_20c1948b-7a5e-4520-969f-a1478d81aa1d-articleLarge.jpg?quality=75&auto=webp&disable=upscale" 
            alt="" 
            className="spinning-image"
          />
          search the epstein files
        </h1>
      </div>

      <div className="search-container">
        <div className="search-box-wrapper">
          <input
            type="text"
            className="search-input"
            placeholder="enter query (try Trump)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <button className="search-button" onClick={performSearch}>
            {loading ? 'SEARCHING...' : 'SEARCH'}
          </button>
        </div>
      </div>

      {searched && (
        <div className="results-container">
          <div className="results-header">
            <div className="results-header-top">
              <h2>Search Results</h2>
              {!loading && results.length > 0 && (
                <div className="sort-controls">
                  <label htmlFor="sort-select" className="sort-label">Sort by:</label>
                  <select
                    id="sort-select"
                    className="sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="most">Most Occurrences</option>
                    <option value="least">Least Occurrences</option>
                    <option value="relevance">Relevance</option>
                  </select>
                </div>
              )}
            </div>
            <p className="results-count">
              {loading ? 'Searching...' : `${results.length} file${results.length !== 1 ? 's' : ''} with matches found`}
            </p>
          </div>

          {!loading && results.length === 0 && (
            <div className="no-results">
              <p>No results found for "{searchQuery}"</p>
              <p className="no-results-hint">Try a different search term</p>
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="results-list">
              {results.map((result, index) => (
                <div 
                  key={index} 
                  className="result-item"
                  onClick={() => openFileView(result)}
                >
                  <div className="result-header">
                    <span className="result-file">{result.file}</span>
                    <span className="result-match-count">
                      {result.matchCount} occurrence{result.matchCount !== 1 ? 's' : ''} found
                    </span>
                  </div>
                  <div className="result-content">
                    {highlightMatch(result.preview, result.query)}
                  </div>
                  <div className="result-click-hint">Click to view full file</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!searched && (
        <div className="welcome-message">
          {loadingFiles ? (
            <>
              <p className="file-count">
                Checking {filesLoaded} of {totalFilesToCheck} possible files
              </p>
              <div className="loading-bar-container">
                <div 
                  className="loading-bar" 
                  style={{ width: `${(filesLoaded / totalFilesToCheck) * 100}%` }}
                ></div>
              </div>
            </>
          ) : (
            <>
              
              <p className="file-count">Loaded {files.length} file{files.length !== 1 ? 's' : ''}</p>
            </>
          )}
        </div>
      )}

      {selectedFile && (
        <div className="file-modal-overlay" onClick={closeFileView}>
          <div className="file-modal" onClick={(e) => e.stopPropagation()}>
            <div className="file-modal-header">
              <h2 className="file-modal-title">{selectedFile.file}</h2>
              <button className="file-modal-close" onClick={closeFileView}>×</button>
            </div>
            <div className="file-modal-content">
              {highlightMatch(selectedFile.fullContent, selectedQuery)}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SearchEngine
