import { useState, useEffect, useMemo } from 'react'; // Correction : minuscule ici
import './App.css';


function App() {
  const [glossaryTerms, setGlossaryTerms] = useState([]); 
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); 
  const [isDark, setIsDark] = useState(false);

  // Récupération des données
  useEffect(() => {
   document.body.className = isDark ? 'dark' : 'light';
  },[isDark]);
  useEffect(() => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    setIsDark(savedTheme === 'dark');
  }
  }, []);

  useEffect(() => {
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);
  useEffect(()=>{ 
    const controller = new AbortController();

    fetch('http://localhost:3000/api/glossary', { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Impossible de joindre le serveur.');
        return response.json();
      })
      .then(data => {
        // On trie par ordre alphabétique dès la réception
        const sortedData = data.sort((a, b) => a.word.localeCompare(b.word));
        setGlossaryTerms(sortedData);
        setLoading(false);
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          setError("Oups ! Impossible de charger le glossaire. Vérifie que l'API est lancée.");
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);
  const toggleTheme = () => {
    setIsDark(prev => !prev);
  };
  // Extraire les catégories uniques de manière dynamique
  const categories = useMemo(() => {
    const uniqueCategories = new Set(glossaryTerms.map(t => t.category));
    return ['Tous', ...Array.from(uniqueCategories).sort()];
  }, [glossaryTerms]);

  // Filtrage intelligent
  const filteredTerms = useMemo(() => {
    return glossaryTerms.filter(term => {
      const search = searchTerm.toLowerCase();
      const matchesSearch =
        term.word.toLowerCase().includes(search) ||
        term.definition.toLowerCase().includes(search);

      const matchesCategory =
        selectedCategory === 'Tous' || term.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory, glossaryTerms]);

  // États de chargement et d'erreur plus "humains"
  if (loading) return (
    <div className="status-container">
      <p>Chargement du glossaire Team_JS en cours...</p>
    </div>
  );

  if (error) return (
    <div className="status-container error">
      <p>😕 {error}</p>
      <button onClick={() => window.location.reload()}>Réessayer</button>
    </div>
  );

  return (
    <div className="container">
      <header className='tete'>
         <label className="switch">
          <input type="checkbox"
          checked={isDark}
          onChange={toggleTheme}
          />
          <span className="slider"></span>
        </label>
        <h1 className="main-title">Glossaire Fullstack</h1>
        <p className="sub-title">L'outil de révision de la Team_JS (Licence 3)</p>
       
             <section className="filters">
        <input
          type="text"
          placeholder="Un concept en tête ? Tapez-le ici..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />

        <div className="category-chips">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`chip ${selectedCategory === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>
        
      </header>



      <main className="glossary-grid">
        {filteredTerms.length > 0 ? (
          filteredTerms.map(term => (
            <article key={term.id} className="card">
              <span className="badge">{term.category}</span>
              <h3>{term.word}</h3>
              <p>{term.definition}</p>
            </article>
          ))
        ) : (
          <div className="no-results">
            <p>Aucun résultat pour "{searchTerm}".</p>
            <button onClick={() => {setSearchTerm(''); setSelectedCategory('Tous');}}>
              Réinitialiser les filtres
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;