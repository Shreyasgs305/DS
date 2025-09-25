import React, { useState, useEffect, useCallback } from 'react';

// Lucide-React icons for a clean UI
import { Plus, Users, ChevronRight, Edit, Star, Sparkles, Trophy, GitFork } from 'lucide-react';

// --- AVL Tree Logic (JavaScript Implementation) ---

// Node Class for the AVL Tree
class Node {
  constructor(name, score, id) {
    this.name = name;
    this.score = score;
    this.id = id;
    this.left = null;
    this.right = null;
    this.height = 1;
  }
}

// AVL Tree Class
class AVLTree {
  constructor() {
    this.root = null;
  }

  getHeight(node) {
    if (!node) return 0;
    return node.height;
  }

  getBalance(node) {
    if (!node) return 0;
    return this.getHeight(node.left) - this.getHeight(node.right);
  }

  rotateRight(y) {
    const x = y.left;
    const T2 = x.right;

    x.right = y;
    y.left = T2;

    y.height = 1 + Math.max(this.getHeight(y.left), this.getHeight(y.right));
    x.height = 1 + Math.max(this.getHeight(x.left), this.getHeight(x.right));

    return x;
  }

  rotateLeft(x) {
    const y = x.right;
    const T2 = y.left;

    y.left = x;
    x.right = T2;

    x.height = 1 + Math.max(this.getHeight(x.left), this.getHeight(x.right));
    y.height = 1 + Math.max(this.getHeight(y.left), this.getHeight(y.right));

    return y;
  }

  insert(node, name, score, id) {
    if (!node) return new Node(name, score, id);

    if (score > node.score) {
      node.left = this.insert(node.left, name, score, id);
    } else if (score < node.score) {
      node.right = this.insert(node.right, name, score, id);
    } else {
      // Handle same scores by name for consistent sorting
      if (name < node.name) {
        node.left = this.insert(node.left, name, score, id);
      } else {
        node.right = this.insert(node.right, name, score, id);
      }
    }

    node.height = 1 + Math.max(this.getHeight(node.left), this.getHeight(node.right));
    const balance = this.getBalance(node);

    // Left Left Case
    if (balance > 1 && score > node.left.score) {
      return this.rotateRight(node);
    }

    // Right Right Case
    if (balance < -1 && score < node.right.score) {
      return this.rotateLeft(node);
    }

    // Left Right Case
    if (balance > 1 && score < node.left.score) {
      node.left = this.rotateLeft(node.left);
      return this.rotateRight(node);
    }

    // Right Left Case
    if (balance < -1 && score > node.right.score) {
      node.right = this.rotateRight(node.right);
      return this.rotateLeft(node);
    }

    return node;
  }
}

// --- Recursive Component for Tree Visualization ---
const TreeNode = ({ node }) => {
  if (!node) return null;

  const hasLeft = !!node.left;
  const hasRight = !!node.right;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', margin: '0.5rem', backgroundColor: 'white', borderRadius: '9999px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', border: '2px solid #cbd5e1', minWidth: '120px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <span style={{ fontWeight: 'bold', fontSize: '0.875rem', color: '#1f2937' }}>{node.name}</span>
          <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Score: {node.score}</span>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
        {hasLeft && (
          <div style={{ flex: '1', borderBottom: '2px solid #9ca3af', borderLeft: '2px solid #9ca3af', borderBottomLeftRadius: '0.5rem', marginTop: '-0.25rem', marginRight: '0.25rem' }}></div>
        )}
        {hasRight && (
          <div style={{ flex: '1', borderBottom: '2px solid #9ca3af', borderRight: '2px solid #9ca3af', borderBottomRightRadius: '0.5rem', marginTop: '-0.25rem', marginLeft: '0.25rem' }}></div>
        )}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
        {hasLeft && (
          <div style={{ display: 'flex', flex: '1', justifyContent: 'center' }}>
            <TreeNode node={node.left} />
          </div>
        )}
        {hasRight && (
          <div style={{ display: 'flex', flex: '1', justifyContent: 'center' }}>
            <TreeNode node={node.right} />
          </div>
        )}
      </div>
    </div>
  );
};

// --- Main App Component ---
const App = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [treeRoot, setTreeRoot] = useState(null);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerScore, setNewPlayerScore] = useState('');
  const [updatePlayerName, setUpdatePlayerName] = useState('');
  const [updatePlayerScore, setUpdatePlayerScore] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });

  // Function to show a temporary message
  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  // Build the AVL tree from the current leaderboard data
  const buildAVLTree = useCallback((players) => {
    const avlTree = new AVLTree();
    let root = null;
    players.forEach(player => {
      root = avlTree.insert(root, player.name, player.score, player.id);
    });
    setTreeRoot(root);
  }, []);

  // Sync tree visualization with leaderboard state
  useEffect(() => {
    buildAVLTree(leaderboard);
  }, [leaderboard, buildAVLTree]);

  // --- Local Data Operations ---
  const handleAddPlayer = (e) => {
    e.preventDefault();
    if (!newPlayerName || newPlayerScore === '' || isNaN(newPlayerScore)) {
      showMessage('Please enter a valid name and score.', 'error');
      return;
    }
    const score = parseInt(newPlayerScore, 10);
    const existingPlayer = leaderboard.find(p => p.name.toLowerCase() === newPlayerName.toLowerCase());
    if (existingPlayer) {
      showMessage('Player with this name already exists.', 'error');
      return;
    }
    
    const newPlayer = {
      name: newPlayerName,
      score: score,
      id: Date.now(), // Simple unique ID
    };
    
    setLeaderboard(prev => {
      const updated = [...prev, newPlayer];
      return updated.sort((a, b) => b.score - a.score);
    });
    
    showMessage('Player added successfully!', 'success');
    setNewPlayerName('');
    setNewPlayerScore('');
  };

  const handleUpdateScore = (e) => {
    e.preventDefault();
    if (!updatePlayerName || updatePlayerScore === '' || isNaN(updatePlayerScore)) {
      showMessage('Please enter a valid name and score.', 'error');
      return;
    }
    const score = parseInt(updatePlayerScore, 10);
    const playerToUpdate = leaderboard.find(p => p.name.toLowerCase() === updatePlayerName.toLowerCase());
    if (!playerToUpdate) {
      showMessage('Player not found.', 'error');
      return;
    }

    const updatedLeaderboard = leaderboard.map(player => 
      player.id === playerToUpdate.id ? { ...player, score: score } : player
    );
    
    setLeaderboard(updatedLeaderboard.sort((a, b) => b.score - a.score));
    
    showMessage('Score updated successfully!', 'success');
    setUpdatePlayerName('');
    setUpdatePlayerScore('');
  };

  const handleDeletePlayer = (playerId) => {
    const updatedLeaderboard = leaderboard.filter(player => player.id !== playerId);
    setLeaderboard(updatedLeaderboard);
    showMessage('Player deleted successfully!', 'success');
  };

  // --- UI Rendering ---
  return (
    <div style={{minHeight: '100vh', backgroundColor: '#f1f5f9', padding: '1rem', fontFamily: 'sans-serif', color: '#1f2937'}}>
      <div style={{margin: '0 auto', maxWidth: '1280px'}}>
        {/* Header */}
        <header style={{textAlign: 'center', marginBottom: '2rem'}}>
          <h1 style={{fontSize: '3rem', fontWeight: '800', color: '#1f2937', marginBottom: '0.5rem', letterSpacing: '-0.025em'}}>
            AVL Tree <span style={{color: '#8b5cf6'}}>Leaderboard</span>
          </h1>
          <p style={{fontSize: '1.125rem', color: '#4b5563'}}>
            Real-time player tracking with a self-balancing tree.
          </p>
        </header>

        {/* Message Box */}
        {message.text && (
          <div style={{padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', textAlign: 'center', color: 'white', backgroundColor: message.type === 'success' ? '#22c55e' : '#ef4444'}}>
            {message.text}
          </div>
        )}

        <div style={{display: 'grid', gridTemplateColumns: 'repeat(1, minmax(0, 1fr))', gap: '2rem'}}>
          {/* Player Management Section */}
          <div style={{backgroundColor: 'white', padding: '2rem', borderRadius: '1rem', boxShadow: '0 10px 15px rgba(0,0,0,0.1)'}}>
            <h2 style={{fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
              <Users size={32} /> Player Management
            </h2>

            {/* Add Player Form */}
            <form onSubmit={handleAddPlayer} style={{marginBottom: '2rem'}}>
              <h3 style={{fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: '#6d28d9', display: 'flex', alignItems: 'center', gap: '0.25rem'}}>
                <Plus size={20} /> Add New Player
              </h3>
              <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                <input
                  type="text"
                  placeholder="Player Name"
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  style={{flex: '1', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #d1d5db', outline: 'none', transition: 'box-shadow 0.2s', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'}}
                />
                <input
                  type="number"
                  placeholder="Score"
                  value={newPlayerScore}
                  onChange={(e) => setNewPlayerScore(e.target.value)}
                  style={{flex: '1', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #d1d5db', outline: 'none', transition: 'box-shadow 0.2s', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'}}
                />
                <button
                  type="submit"
                  style={{backgroundColor: '#8b5cf6', color: 'white', fontWeight: 'bold', padding: '0.75rem 1.5rem', borderRadius: '0.75rem', border: 'none', cursor: 'pointer', transition: 'background-color 0.3s, transform 0.3s'}}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#7c3aed'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#8b5cf6'}
                >
                  Add Player
                </button>
              </div>
            </form>

            {/* Update Score Form */}
            <form onSubmit={handleUpdateScore}>
              <h3 style={{fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: '#6d28d9', display: 'flex', alignItems: 'center', gap: '0.25rem'}}>
                <Edit size={20} /> Update Player Score
              </h3>
              <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                <input
                  type="text"
                  placeholder="Player Name"
                  value={updatePlayerName}
                  onChange={(e) => setUpdatePlayerName(e.target.value)}
                  style={{flex: '1', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #d1d5db', outline: 'none', transition: 'box-shadow 0.2s', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'}}
                />
                <input
                  type="number"
                  placeholder="New Score"
                  value={updatePlayerScore}
                  onChange={(e) => setUpdatePlayerScore(e.target.value)}
                  style={{flex: '1', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #d1d5db', outline: 'none', transition: 'box-shadow 0.2s', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'}}
                />
                <button
                  type="submit"
                  style={{backgroundColor: '#8b5cf6', color: 'white', fontWeight: 'bold', padding: '0.75rem 1.5rem', borderRadius: '0.75rem', border: 'none', cursor: 'pointer', transition: 'background-color 0.3s, transform 0.3s'}}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#7c3aed'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#8b5cf6'}
                >
                  Update Score
                </button>
              </div>
            </form>
          </div>

          {/* Leaderboard & Tree Visualization Section */}
          <div style={{backgroundColor: 'white', padding: '2rem', borderRadius: '1rem', boxShadow: '0 10px 15px rgba(0,0,0,0.1)'}}>
            <h2 style={{fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
              <Trophy size={32} /> Live Leaderboard
            </h2>
            <div style={{display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem'}}>
              {leaderboard.length === 0 ? (
                <p style={{color: '#6b7280', textAlign: 'center', padding: '1rem 0'}}>Leaderboard is empty. Add some players!</p>
              ) : (
                leaderboard.map((player, index) => (
                  <div key={player.id} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#f3e8ff', padding: '1rem', borderRadius: '0.75rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', transition: 'background-color 0.2s'}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
                      <span style={{fontSize: '1.5rem', fontWeight: 'bold', color: '#6d28d9', width: '2rem', textAlign: 'center'}}>{index + 1}</span>
                      <div style={{display: 'flex', flexDirection: 'column'}}>
                        <span style={{fontWeight: '600', fontSize: '1.125rem'}}>{player.name}</span>
                        <span style={{fontSize: '0.875rem', color: '#8b5cf6'}}>Score: {player.score}</span>
                      </div>
                    </div>
                    <button onClick={() => handleDeletePlayer(player.id)} style={{color: '#ef4444', transition: 'color 0.2s', border: 'none', background: 'none', cursor: 'pointer', outline: 'none'}}>
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* AVL Tree Visualization */}
        <div style={{marginTop: '2rem', backgroundColor: 'white', padding: '2rem', borderRadius: '1rem', boxShadow: '0 10px 15px rgba(0,0,0,0.1)', textAlign: 'center'}}>
          <h2 style={{fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'}}>
            <GitFork size={32} /> AVL Tree Visualization
          </h2>
          <p style={{color: '#4b5563', marginBottom: '2rem'}}>
            The tree below automatically rebalances to maintain efficiency.
          </p>
          <div style={{display: 'flex', justifyContent: 'center', padding: '1rem', overflowX: 'auto', minHeight: '300px'}}>
            {leaderboard.length > 0 ? (
              <TreeNode node={treeRoot} />
            ) : (
              <div style={{color: '#6b7280', textAlign: 'center', padding: '2rem 0'}}>No tree to display. Add players to see the magic!</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
