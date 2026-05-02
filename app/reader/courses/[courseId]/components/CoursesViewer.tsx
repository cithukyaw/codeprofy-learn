'use client';

import { useState, useMemo, useEffect } from 'react';
import MarkdownPreview from '@uiw/react-markdown-preview';
import TableOfContents from './TableOfContents';

interface MarkdownFile {
  path: string;
  content: string;
  title: string;
  relativePath: string;
}

interface CoursesViewerProps {
  files: MarkdownFile[];
  courseId: string;
}

export default function CoursesViewer({ files, courseId }: CoursesViewerProps) {
  // Sidebar state - open by default on desktop, closed on mobile
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // TOC sidebar state - closed by default
  const [isTocOpen, setIsTocOpen] = useState(false);

  // Theme state
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Initialize sidebar state based on screen size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsSidebarOpen(window.innerWidth >= 768); // md breakpoint
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);

    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Initialize and track theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setIsDarkMode(mediaQuery.matches);

    const handleThemeChange = (e: MediaQueryListEvent) => {
      setIsDarkMode(e.matches);
    };

    mediaQuery.addEventListener('change', handleThemeChange);
    return () => mediaQuery.removeEventListener('change', handleThemeChange);
  }, []);

  // Find README.md as default, prioritize root-level README, fallback to first file
  const defaultFile = files.find(file =>
    file.title.toLowerCase() === 'readme' && file.relativePath === 'README.md'
  ) || files.find(file =>
    file.title.toLowerCase() === 'readme' && !file.relativePath.includes('/')
  ) || files.find(file =>
    file.title.toLowerCase() === 'readme'
  ) || files[0] || null;

  const [selectedFile, setSelectedFile] = useState<MarkdownFile | null>(defaultFile);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set());

  // Ensure default file is set when files change
  useEffect(() => {
    if (!selectedFile && defaultFile) {
      setSelectedFile(defaultFile);
    }
  }, [defaultFile, selectedFile]);

  // Filter files based on search term
  const filteredFiles = useMemo(() => {
    if (!searchTerm) return files;
    return files.filter(file =>
      file.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      file.relativePath.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [files, searchTerm]);

  // Group filtered files by directory
  const groupedFiles = filteredFiles.reduce((acc, file) => {
    const dir = file.relativePath.split('/').slice(0, -1).join('/') || 'root';
    if (!acc[dir]) {
      acc[dir] = [];
    }
    acc[dir].push(file);
    return acc;
  }, {} as Record<string, MarkdownFile[]>);

  // Toggle directory expansion and open README if available
  const toggleDirectory = (dir: string) => {
    const newExpanded = new Set(expandedDirs);
    if (newExpanded.has(dir)) {
      newExpanded.delete(dir);
    } else {
      newExpanded.add(dir);

      // Look for README.md in this directory and open it
      const dirFiles = groupedFiles[dir] || [];
      const readmeFile = dirFiles.find(file =>
        file.title.toLowerCase() === 'readme' ||
        file.relativePath.toLowerCase().endsWith('/readme.md') ||
        file.relativePath.toLowerCase().endsWith('readme.md')
      );

      if (readmeFile) {
        handleFileSelect(readmeFile);
      }
    }
    setExpandedDirs(newExpanded);
  };

  // Handle file selection and close sidebar on mobile
  const handleFileSelect = (file: MarkdownFile) => {
    setSelectedFile(file);
    // Close sidebar on mobile after selecting a file
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
    // Scroll to top of the main content area
    const mainContent = document.querySelector('.flex-1.overflow-y-auto');
    if (mainContent) {
      mainContent.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Auto-expand directory containing selected file
  useEffect(() => {
    if (selectedFile) {
      const fileDir = selectedFile.relativePath.split('/').slice(0, -1).join('/');
      if (fileDir && fileDir !== 'root') {
        setExpandedDirs(prev => new Set([...prev, fileDir]));
      }
    }
  }, [selectedFile]);

  return (
    <div className="flex h-screen relative">
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black opacity-50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <div className={`
        fixed md:relative z-50 md:z-auto
        w-80 bg-[var(--background)] border-r border-gray-200 dark:border-gray-700 overflow-y-auto
        h-full
        transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        ${isSidebarOpen ? 'md:block' : 'md:block'}
      `}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          {/* Mobile Close Button */}
          <div className="md:hidden flex justify-end mb-3">
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-2 rounded-md text-[var(--foreground)] hover:text-[var(--foreground)] hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Back to courses link */}
          {/*<Link*/}
          {/*  href="/reader/courses"*/}
          {/*  className="inline-flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-[var(--foreground)] mb-3"*/}
          {/*>*/}
          {/*  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">*/}
          {/*    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />*/}
          {/*  </svg>*/}
          {/*  Back to Courses*/}
          {/*</Link>*/}

          <h1 className="text-xl font-semibold text-[var(--foreground)]">{courseId}</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{files.length} files</p>

          {/* Search */}
          <div className="mt-3">
            <input
              type="text"
              placeholder="Search files..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <nav className="p-4">
          {Object.entries(groupedFiles).map(([directory, dirFiles]) => {
            // Skip showing "root" directory label
            if (directory === 'root') {
              return (
                <div key={directory} className="mb-6">
                  <ul className="space-y-1">
                    {dirFiles.map((file) => (
                      <li key={file.relativePath}>
                        <button
                          onClick={() => handleFileSelect(file)}
                          className={`w-full text-left px-2 py-1.5 text-sm rounded-md transition-colors ${
                            selectedFile?.relativePath === file.relativePath
                              ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-l-2 border-blue-500'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                          }`}
                        >
                          {file.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            }

            const isExpanded = expandedDirs.has(directory);
            const dirName = directory.split('/').pop() || directory;

            return (
              <div key={directory} className="mb-4">
                <button
                  onClick={() => toggleDirectory(directory)}
                  className="flex items-center w-full text-left px-2 py-1.5 text-sm font-medium text-[var(--foreground)] hover:bg-gray-50 dark:hover:bg-gray-800 rounded-md transition-colors"
                >
                  <svg
                    className={`w-4 h-4 mr-2 transition-transform ${
                      isExpanded ? 'rotate-90' : 'rotate-0'
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  📁 {dirName}
                </button>

                {isExpanded && (
                  <ul className="ml-6 mt-1 space-y-1">
                    {dirFiles.map((file) => (
                      <li key={file.relativePath}>
                        <button
                          onClick={() => handleFileSelect(file)}
                          className={`w-full text-left px-2 py-1.5 text-sm rounded-md transition-colors ${
                            selectedFile?.relativePath === file.relativePath
                              ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-l-2 border-blue-500'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                          }`}
                        >
                          📄 {file.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}

          {filteredFiles.length === 0 && searchTerm && (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400 text-sm">No files match your search</p>
            </div>
          )}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto md:ml-0">
        {/* Mobile Header with Menu Button */}
        <div className="md:hidden bg-[var(--background)] border-b border-gray-200 dark:border-gray-700 px-4 py-3 sticky top-0 z-30">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 rounded-md text-gray-600 dark:text-gray-400 hover:text-[var(--foreground)] hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h1 className="text-lg font-semibold text-[var(--foreground)]">{courseId}</h1>
            <div className="w-10" /> {/* Spacer for centering */}
          </div>
        </div>

        {selectedFile ? (
          <div>
            {/* Header */}
            <div className="bg-[var(--background)] border-b border-gray-50 dark:border-gray-800 drop-shadow-md px-6 py-4 sticky top-0 md:top-0 z-10 md:block hidden">
              <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 mb-2">
                <span>courses</span>
                <span className="mx-1">/</span>
                <span>{courseId}</span>
                {selectedFile.relativePath.split('/').slice(0, -1).map((segment, index) => (
                  <span key={index} className="flex items-center">
                    <span className="mx-1">/</span>
                    <span>{segment}</span>
                  </span>
                ))}
              </div>
              <h1 className="text-2xl font-semibold text-[var(--foreground)]">
                {selectedFile.title}
                {selectedFile.title.toLowerCase() === 'readme' && (
                  <span className="ml-2 text-sm text-green-600 font-normal">(Default)</span>
                )}
              </h1>
            </div>

            {/* Markdown Content */}
            <div className="p-6 px-10">
              <MarkdownPreview
                source={selectedFile.content}
                style={{
                  backgroundColor: 'transparent',
                  fontFamily: 'inherit',
                  color: 'var(--foreground)',
                }}
                wrapperElement={{
                  'data-color-mode': isDarkMode ? 'dark' : 'light'
                }}
                rehypeRewrite={(node, _index, _parent) => {
                  // Add IDs to headers for TOC navigation
                  if (node.type === 'element' && ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(node.tagName)) {
                    const text = node.children
                      ?.map((child: any) => child.type === 'text' ? child.value : '')
                      .join('')
                      .trim();

                    if (text) {
                      // Clean text similar to TOC component
                      const cleanText = text
                        .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold
                        .replace(/\*(.*?)\*/g, '$1')     // Remove italic
                        .replace(/`(.*?)`/g, '$1')       // Remove inline code
                        .replace(/\[(.*?)\]\(.*?\)/g, '$1'); // Remove links

                      const id = cleanText
                        .toLowerCase()
                        .replace(/[^\w\s-]/g, '')
                        .replace(/\s+/g, '-')
                        .replace(/-+/g, '-')
                        .replace(/^-+|-+$/g, '') // Remove leading/trailing dashes
                        .trim();

                      if (id) {
                        node.properties = { ...node.properties, id };
                      }
                    }
                  }
                }}
              />
            </div>

            {/* Table of Contents */}
            <TableOfContents
              content={selectedFile.content}
              isOpen={isTocOpen}
              onToggle={() => setIsTocOpen(!isTocOpen)}
            />
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h2 className="text-xl font-medium text-[var(--foreground)] mb-2">
                No files found
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                No markdown files were found in this course directory.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
