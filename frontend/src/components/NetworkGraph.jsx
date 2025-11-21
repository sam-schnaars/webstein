import { useEffect, useState } from 'react'
import ForceGraph2D from 'react-force-graph-2d'
import './NetworkGraph.css'

const NetworkGraph = () => {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAndProcessFiles()
  }, [])

  useEffect(() => {
    const handleResize = () => {
      setGraphData(prevData => {
        const updatedNodes = prevData.nodes.map(node => {
          if (node.id === 'X') {
            return { ...node, fx: window.innerWidth / 2, fy: window.innerHeight / 2 - 50 }
          }
          return node
        })
        return { ...prevData, nodes: updatedNodes }
      })
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const loadAndProcessFiles = async () => {
    try {
      // List of txt files to process
      const files = [
        '/data/file1.txt',
        '/data/file2.txt',
        '/data/file3.txt',
        '/data/file4.txt',
        '/data/file5.txt'
      ]

      const nameFrequency = {}
      const allText = []

      // Fetch and process all files
      for (const file of files) {
        try {
          const response = await fetch(file)
          const text = await response.text()
          allText.push(text)
        } catch (error) {
          console.warn(`Could not load ${file}:`, error)
        }
      }

      // Process all text to find names and their connection to X
      const combinedText = allText.join(' ')
      
      // Split by sentences (periods, exclamation, question marks)
      const sentences = combinedText.split(/[.!?]+\s*/).filter(s => s.trim().length > 0)
      
      sentences.forEach(sentence => {
        // Check if sentence contains X (as a whole word, case-insensitive)
        const hasX = /\bX\b/i.test(sentence)
        
        if (hasX) {
          // Extract all words from the sentence
          const words = sentence.trim().split(/\s+/)
          
          words.forEach(word => {
            // Clean the word (remove punctuation at start/end)
            const cleaned = word.replace(/^[.,!?;:()]+|[.,!?;:()]+$/g, '').trim()
            
            // Check if it's a potential name:
            // - Length > 1
            // - Starts with uppercase letter
            // - Not "X"
            // - Not all lowercase (has uppercase)
            if (cleaned.length > 1 && 
                /^[A-Z]/.test(cleaned) && 
                cleaned !== 'X' &&
                cleaned !== cleaned.toLowerCase()) {
              nameFrequency[cleaned] = (nameFrequency[cleaned] || 0) + 1
            }
          })
        }
      })

      console.log('Name frequencies:', nameFrequency)

      // Get container dimensions (approximate, will be set properly on render)
      const centerX = typeof window !== 'undefined' ? window.innerWidth / 2 : 500
      const centerY = typeof window !== 'undefined' ? window.innerHeight / 2 - 50 : 400
      
      // Create nodes and links
      const xNode = { id: 'X', name: 'X', group: 0, size: 25, fx: centerX, fy: centerY, frequency: 0 }
      const nodes = [xNode]

      const links = []

      Object.entries(nameFrequency).forEach(([name, frequency]) => {
        if (frequency > 0) {
          const nameNode = {
            id: name,
            name: name,
            group: 1,
            size: Math.max(8, Math.min(20, 8 + frequency * 2)),
            frequency: frequency
          }
          nodes.push(nameNode)
          
          links.push({
            source: xNode,
            target: nameNode,
            value: frequency,
            distance: Math.max(80, 200 - frequency * 15)
          })
        }
      })

      console.log('Graph data:', { nodes: nodes.length, links: links.length })
      console.log('Links:', links)

      setGraphData({ nodes, links })
      setLoading(false)
    } catch (error) {
      console.error('Error processing files:', error)
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading network graph...</div>
  }

  return (
    <div className="network-container">
      <h1>Network Visualization</h1>
      <div className="graph-wrapper">
        <ForceGraph2D
          graphData={graphData}
          nodeLabel={node => {
            if (node.id === 'X') {
              return 'X (Center)'
            }
            // Use frequency stored on node, or find from link
            const frequency = node.frequency || 
              graphData.links.find(l => {
                const targetId = typeof l.target === 'string' ? l.target : l.target?.id
                return targetId === node.id
              })?.value || 0
            return `${node.name} (Mentioned ${frequency} time${frequency !== 1 ? 's' : ''})`
          }}
          nodeColor={node => node.id === 'X' ? '#ff6b6b' : '#4ecdc4'}
          nodeVal={node => node.size}
          linkColor={() => 'rgba(100, 100, 100, 0.3)'}
          linkWidth={link => Math.max(1, Math.min(5, link.value))}
          linkDirectionalArrowLength={6}
          linkDirectionalArrowRelPos={1}
          cooldownTicks={100}
          onNodeDragEnd={node => {
            // Keep X fixed in center
            if (node.id === 'X') {
              node.fx = window.innerWidth / 2
              node.fy = window.innerHeight / 2 - 50
            }
          }}
          onEngineStop={() => {
            // Center X node after simulation (preserve all node properties)
            setGraphData(prevData => {
              const updatedNodes = prevData.nodes.map(node => {
                if (node.id === 'X') {
                  return { ...node, fx: window.innerWidth / 2, fy: window.innerHeight / 2 - 50 }
                }
                return node
              })
              return { ...prevData, nodes: updatedNodes }
            })
          }}
        />
      </div>
    </div>
  )
}

export default NetworkGraph

