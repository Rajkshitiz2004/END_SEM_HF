import React, { useState, useEffect } from 'react';
import { Search, SortAsc, RefreshCw, ExternalLink, Calendar, User } from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';

const CACHE_KEY = 'dashboard_news_cache';
const CACHE_TIME = 15 * 60 * 1000; // 15 minutes

const NewsSection = ({ onNewsUpdate }) => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date'); // 'date' or 'source'

  const fetchNews = async (force = false) => {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached && !force) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < CACHE_TIME) {
        setArticles(data);
        onNewsUpdate(data);
        return;
      }
    }

    setLoading(true);
    setError(null);
    const apiKey = import.meta.env.VITE_NEWS_API_KEY;

    if (!apiKey) {
      setError("News API Key missing. Please add VITE_NEWS_API_KEY to your .env file.");
      setLoading(false);
      return;
    }

    try {
      let allArticles = [];
      
      if (apiKey.startsWith('pub_')) {
        // NewsData.io logic
        const [scienceRes, techRes] = await Promise.all([
          axios.get(`https://newsdata.io/api/1/news?apikey=${apiKey}&category=science&size=5`),
          axios.get(`https://newsdata.io/api/1/news?apikey=${apiKey}&category=technology&size=5`)
        ]);

        const mapData = (res) => (res.data.results || []).map(item => ({
          title: item.title,
          description: item.description || item.content,
          url: item.link,
          urlToImage: item.image_url,
          publishedAt: item.pubDate,
          source: { name: item.source_id },
          author: item.creator ? item.creator[0] : 'Anonymous'
        }));

        allArticles = [...mapData(scienceRes), ...mapData(techRes)];
      } else {
        // NewsAPI.org logic (Original)
        const [scienceRes, techRes] = await Promise.all([
          axios.get(`https://newsapi.org/v2/top-headlines?category=science&pageSize=5&apiKey=${apiKey}`),
          axios.get(`https://newsapi.org/v2/top-headlines?category=technology&pageSize=5&apiKey=${apiKey}`)
        ]);
        allArticles = [...scienceRes.data.articles, ...techRes.data.articles];
      }

      setArticles(allArticles);
      onNewsUpdate(allArticles);
      
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        data: allArticles,
        timestamp: Date.now()
      }));
    } catch (err) {
      console.error("Error fetching news:", err);
      setError("Failed to fetch news. Please check your API key and network.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const filteredArticles = articles
    .filter(art => 
      art.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.source?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.publishedAt) - new Date(a.publishedAt);
      }
      return a.source.name.localeCompare(b.source.name);
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold">Latest Intelligence</h2>
          <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full dark:bg-blue-900/30 dark:text-blue-300">
            {articles.length} Articles
          </span>
        </div>
        
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search news..."
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <select 
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm outline-none cursor-pointer"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="date">Sort by Date</option>
            <option value="source">Sort by Source</option>
          </select>
          
          <button 
            onClick={() => fetchNews(true)}
            className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
          >
            <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl text-red-600 dark:text-red-400 flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => fetchNews(true)} className="underline font-bold">Retry</button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1,2,3,4].map(i => (
            <div key={i} className="glass rounded-3xl p-4 h-48 animate-pulse flex flex-col gap-4">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
              <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredArticles.map((article, idx) => (
            <div key={idx} className="glass rounded-3xl overflow-hidden hover:scale-[1.02] transition-all duration-300 group">
              <div className="h-48 overflow-hidden relative">
                <img 
                  src={article.urlToImage || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80'} 
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-blue-600 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">
                  {article.source.name}
                </div>
              </div>
              <div className="p-5 space-y-3">
                <h3 className="font-bold text-lg leading-snug line-clamp-2 min-h-[3.5rem]">
                  {article.title}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-3">
                  {article.description}
                </p>
                <div className="flex items-center gap-4 text-[11px] text-slate-400 font-medium">
                  <div className="flex items-center gap-1">
                    <User size={12} />
                    <span className="truncate max-w-[100px]">{article.author || 'Anonymous'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar size={12} />
                    <span>{format(new Date(article.publishedAt), 'MMM dd, yyyy')}</span>
                  </div>
                </div>
                <a 
                  href={article.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 py-2.5 rounded-xl transition-all font-bold text-sm"
                >
                  Read Intelligence <ExternalLink size={14} />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NewsSection;
