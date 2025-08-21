import React, { useState, useEffect } from 'react';
import { Search, Filter, Star, GitFork, Calendar, User, ExternalLink, RefreshCw, Code, AlertCircle } from 'lucide-react';

const GitHubIssueTracker = () => {
  const [issues, setIssues] = useState([]);
  const [filteredIssues, setFilteredIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Filter states
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedActivity, setSelectedActivity] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const languages = ['JavaScript', 'Python', 'TypeScript', 'CSS', 'Go', 'Java', 'Rust'];

  // Fetch issues from GitHub
  const fetchIssues = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        "https://api.github.com/search/issues?q=label:%22good%20first%20issue%22+state:open&per_page=30"
      );

      if (!response.ok) {
        throw new Error(`GitHub API error: ${response.status}`);
      }

      const data = await response.json();

      // API returns results under "items"
      setIssues(data.items || []);
      setFilteredIssues(data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  useEffect(() => {
    filterIssues();
  }, [searchTerm, selectedLanguage, selectedDifficulty, selectedActivity, issues]);

  const filterIssues = () => {
    let filtered = [...issues];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(issue =>
        issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.body?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // NOTE: GitHub API doesn’t return repo language directly in issue search
    // This filter won’t work unless you fetch repo details separately
    if (selectedLanguage !== 'all') {
      filtered = filtered.filter(issue =>
        issue.repository_url.toLowerCase().includes(selectedLanguage.toLowerCase())
      );
    }

    // Difficulty filter
    if (selectedDifficulty !== 'all') {
      const hasGoodFirstIssue = (issue) =>
        issue.labels.some(label => label.name.toLowerCase().includes('good first issue'));

      const hasHelpWanted = (issue) =>
        issue.labels.some(label => label.name.toLowerCase().includes('help wanted'));

      filtered = filtered.filter(issue => {
        if (selectedDifficulty === 'beginner') return hasGoodFirstIssue(issue);
        if (selectedDifficulty === 'intermediate') return hasHelpWanted(issue) && !hasGoodFirstIssue(issue);
        if (selectedDifficulty === 'advanced') return !hasGoodFirstIssue(issue) && !hasHelpWanted(issue);
        return true;
      });
    }

    // Activity filter
    if (selectedActivity !== 'all') {
      const now = new Date();
      filtered = filtered.filter(issue => {
        const updatedAt = new Date(issue.updated_at);
        const daysDiff = (now - updatedAt) / (1000 * 60 * 60 * 24);

        if (selectedActivity === 'recent') return daysDiff <= 7;
        if (selectedActivity === 'active') return daysDiff <= 30 && issue.comments > 5;
        if (selectedActivity === 'stale') return daysDiff > 30;
        return true;
      });
    }

    setFilteredIssues(filtered);
  };

  const refreshIssues = () => {
    fetchIssues();
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getDifficultyBadge = (labels) => {
    const hasGoodFirstIssue = labels.some(label =>
      label.name.toLowerCase().includes('good first issue')
    );
    const hasHelpWanted = labels.some(label =>
      label.name.toLowerCase().includes('help wanted')
    );

    if (hasGoodFirstIssue) {
      return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Beginner</span>;
    }
    if (hasHelpWanted) {
      return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">Intermediate</span>;
    }
    return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">Advanced</span>;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-3 rounded-lg">
                <Code className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">GitHub Issue Tracker</h1>
                <p className="text-gray-600">Find your next open source contribution</p>
              </div>
            </div>
            <div className="mt-4 lg:mt-0 flex items-center space-x-4">
              <button
                onClick={refreshIssues}
                disabled={loading}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <div className="text-sm text-gray-500">
                {filteredIssues.length} issues found
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm border p-6 sticky top-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
                >
                  <Filter className="h-4 w-4" />
                </button>
              </div>

              <div className={`space-y-6 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                {/* Search */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search issues..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Language Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All Languages</option>
                    {languages.map(lang => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>

                {/* Difficulty Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
                  <select
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All Levels</option>
                    <option value="beginner">Beginner (Good First Issue)</option>
                    <option value="intermediate">Intermediate (Help Wanted)</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                {/* Activity Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Activity</label>
                  <select
                    value={selectedActivity}
                    onChange={(e) => setSelectedActivity(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All Activity</option>
                    <option value="recent">Recently Updated (7 days)</option>
                    <option value="active">Active Discussion (5+ comments)</option>
                    <option value="stale">Stale (30+ days)</option>
                  </select>
                </div>

                {/* Clear Filters */}
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedLanguage('all');
                    setSelectedDifficulty('all');
                    setSelectedActivity('all');
                  }}
                  className="w-full px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Issues</h3>
                <p className="text-red-600 mb-4">{error}</p>
                <button
                  onClick={refreshIssues}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            ) : filteredIssues.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border p-8 text-center">
                <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Issues Found</h3>
                <p className="text-gray-600">Try adjusting your filters or search terms.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredIssues.map((issue) => (
                  <div key={issue.id} className="bg-white rounded-xl shadow-sm border hover:shadow-md transition-shadow">
                    <div className="p-6">
                      {/* Issue Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600">
                              <a href={issue.html_url} target="_blank" rel="noopener noreferrer">
                                {issue.title}
                              </a>
                            </h3>
                            <ExternalLink className="h-4 w-4 text-gray-400 hover:text-blue-600" />
                          </div>
                          {/* Repo URL (not full repo info here) */}
                          <div className="text-sm text-gray-600 mb-3">
                            From: {issue.repository_url.replace("https://api.github.com/repos/", "")}
                          </div>
                        </div>
                        {getDifficultyBadge(issue.labels)}
                      </div>

                      {/* Issue Description */}
                      <p className="text-gray-700 mb-4 line-clamp-2">{issue.body}</p>

                      {/* Labels */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {issue.labels.slice(0, 4).map((label) => (
                          <span
                            key={label.id}
                            className="px-2 py-1 text-xs rounded-full text-white"
                            style={{ backgroundColor: `#${label.color}` }}
                          >
                            {label.name}
                          </span>
                        ))}
                      </div>

                      {/* Issue Metadata */}
                      <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4" />
                            <span>by {issue.user.login}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4" />
                            <span>Updated {formatDate(issue.updated_at)}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span>{issue.comments} comments</span>
                          <a
                            href={issue.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            View Issue
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GitHubIssueTracker;
