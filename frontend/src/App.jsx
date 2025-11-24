import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useDarkMode } from "./context/DarkModeContext";
import axios from "axios";

const App = () => {
  const [publicNotes, setPublicNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isDarkMode, toggleDarkMode } = useDarkMode();

  // Fetch public notes
  const fetchPublicNotes = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:8080/public-notes");
      setPublicNotes(res.data.notes || []);
    } catch (err) {
      console.error("Error fetching public notes:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublicNotes();
  }, []);

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' : 'bg-gradient-to-br from-blue-50 via-white to-indigo-100'}`}>
      {/* Dark Mode Toggle */}
      <button
        onClick={toggleDarkMode}
        className={`absolute top-6 right-6 p-3 rounded-full ${isDarkMode ? 'bg-gray-700 text-yellow-400' : 'bg-white text-gray-800'} shadow-lg hover:opacity-80 transition-all z-10`}
      >
        {isDarkMode ? '☀️' : '🌙'}
      </button>

      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center min-h-screen px-4">
        <div className="text-center mb-12">
          <div className="mb-8">
            <div className={`w-20 h-20 mx-auto mb-6 ${isDarkMode ? 'bg-blue-600' : 'bg-blue-500'} rounded-full flex items-center justify-center shadow-lg`}>
              <span className="text-3xl">📝</span>
            </div>
            <h1 className={`text-5xl font-extrabold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Welcome to NotesApp
            </h1>
            <p className={`text-xl mb-8 max-w-2xl mx-auto ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Create, organize, and share your thoughts with our secure note-taking platform. 
              Join thousands of users who trust us with their ideas.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Link
              to="/login"
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-medium shadow-lg transform hover:scale-105"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className={`px-8 py-3 rounded-lg font-medium shadow-lg transform hover:scale-105 transition-all ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-white hover:bg-gray-50 text-gray-900 border border-gray-300'}`}
            >
              Create Account
            </Link>
          </div>
          
          <div className="text-center mb-16">
            <Link
              to="/community"
              className={`inline-flex items-center px-6 py-3 rounded-lg font-medium transition-all ${isDarkMode ? 'bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700' : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300'}`}
            >
              <span className="mr-2">🌟</span>
              Explore Community Notes
            </Link>
          </div>
        </div>

        {/* Quick Preview Section */}
        <div className="w-full max-w-6xl">
          <div className="text-center mb-8">
            <h2 className={`text-3xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              📢 Latest Community Notes
            </h2>
            <p className={`text-lg ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Get a taste of what our community is sharing
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
          ) : publicNotes.length === 0 ? (
            <div className="text-center py-12">
              <div className={`text-6xl mb-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`}>📝</div>
              <p className={`text-xl ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                No public notes yet. Be the first to share your thoughts!
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {publicNotes.slice(0, 3).map((note) => (
                  <div key={note._id} className={`${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} p-6 rounded-xl border shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className={`font-bold text-lg ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {note.title}
                      </h3>
                      <span className="px-2 py-1 bg-green-500 text-white text-xs rounded-full">
                        Public
                      </span>
                    </div>
                    <p className={`mb-4 leading-relaxed ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {note.content.length > 100 ? `${note.content.substring(0, 100)}...` : note.content}
                    </p>
                    <div className={`text-xs flex items-center justify-between pt-3 border-t ${isDarkMode ? 'border-gray-700 text-gray-500' : 'border-gray-200 text-gray-500'}`}>
                      <span>By: {note.user?.name || 'Anonymous'}</span>
                      <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="text-center">
                <Link
                  to="/community"
                  className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all font-medium shadow-lg transform hover:scale-105"
                >
                  <span className="mr-2">👀</span>
                  View All {publicNotes.length} Community Notes
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Features Section */}
        <div className="w-full max-w-4xl mt-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className={`w-16 h-16 mx-auto mb-4 ${isDarkMode ? 'bg-blue-600' : 'bg-blue-500'} rounded-full flex items-center justify-center`}>
                <span className="text-2xl">🔒</span>
              </div>
              <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Secure</h3>
              <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Your notes are protected with JWT authentication</p>
            </div>
            <div className="text-center">
              <div className={`w-16 h-16 mx-auto mb-4 ${isDarkMode ? 'bg-green-600' : 'bg-green-500'} rounded-full flex items-center justify-center`}>
                <span className="text-2xl">⚡</span>
              </div>
              <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Fast</h3>
              <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Lightning-fast note creation and editing</p>
            </div>
            <div className="text-center">
              <div className={`w-16 h-16 mx-auto mb-4 ${isDarkMode ? 'bg-purple-600' : 'bg-purple-500'} rounded-full flex items-center justify-center`}>
                <span className="text-2xl">🌐</span>
              </div>
              <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Share</h3>
              <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Make your notes public to inspire others</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;