'use client';

import { useState, useEffect } from 'react';

interface TOCItem {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  content: string;
  isOpen: boolean;
  onToggle: () => void;
}

const headingRegex = /^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/;
const fenceRegex = /^ {0,3}(`{3,}|~{3,})/;
const SCROLL_PADDING = 16;

function getScrollContainer(element: HTMLElement): HTMLElement {
  let parent = element.parentElement;

  while (parent) {
    const { overflowY } = window.getComputedStyle(parent);
    const canScroll = /(auto|scroll|overlay)/.test(overflowY);

    if (canScroll && parent.scrollHeight > parent.clientHeight) {
      return parent;
    }

    parent = parent.parentElement;
  }

  return document.scrollingElement as HTMLElement;
}

function getStickyHeaderOffset(scrollContainer: HTMLElement): number {
  const containerTop = scrollContainer === document.scrollingElement ? 0 : scrollContainer.getBoundingClientRect().top;

  const stickyHeaders = Array.from(scrollContainer.querySelectorAll<HTMLElement>('*'))
  .filter((element) => {
    const styles = window.getComputedStyle(element);
    const rect = element.getBoundingClientRect();

    return (
      styles.position === 'sticky' &&
      rect.height > 0 &&
      rect.top <= containerTop + 1 &&
      rect.bottom > containerTop
    );
  });

  return stickyHeaders.reduce((offset, header) => {
    return offset + header.getBoundingClientRect().height;
  }, SCROLL_PADDING);
}

function extractHeadings(content: string): TOCItem[] {
  const items: TOCItem[] = [];
  let activeFence: { marker: '`' | '~'; length: number } | null = null;

  for (const line of content.split(/\r?\n/)) {
    const fenceMatch = line.match(fenceRegex);

    if (fenceMatch) {
      const fence = fenceMatch[1];
      const marker = fence[0] as '`' | '~';

      if (!activeFence) {
        activeFence = { marker, length: fence.length };
      } else if (activeFence.marker === marker && fence.length >= activeFence.length) {
        activeFence = null;
      }

      continue;
    }

    if (activeFence) {
      continue;
    }

    const headingMatch = line.match(headingRegex);
    if (!headingMatch) {
      continue;
    }

    const level = headingMatch[1].length;
    const text = headingMatch[2].trim();

    const cleanText = text
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/`(.*?)`/g, '$1')
      .replace(/\[(.*?)\]\(.*?\)/g, '$1');

    const id = cleanText
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '')
      .trim();

    if (id && cleanText) {
      items.push({ id, text: cleanText, level });
    }
  }

  return items;
}

export default function TableOfContents({ content, isOpen, onToggle }: TableOfContentsProps) {
  const [tocItems, setTocItems] = useState<TOCItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');

  // Extract headers from markdown content
  useEffect(() => {
    setTocItems(extractHeadings(content));
  }, [content]);

  // Handle scroll to section
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const scrollContainer = getScrollContainer(element);
      const containerTop = scrollContainer === document.scrollingElement ? 0 : scrollContainer.getBoundingClientRect().top;
      const targetTop = element.getBoundingClientRect().top - containerTop + scrollContainer.scrollTop;

      scrollContainer.scrollTo({
        top: Math.max(targetTop - getStickyHeaderOffset(scrollContainer), 0),
        behavior: 'smooth',
      });
      setActiveId(id);

      // Close TOC on mobile after clicking
      if (window.innerWidth < 768) {
        onToggle();
      }
    }
  };

  // Track active section on scroll
  useEffect(() => {
    const handleScroll = () => {
      const headings = tocItems.map(item => document.getElementById(item.id)).filter(Boolean);
      const firstHeading = headings[0];
      const scrollContainer = firstHeading ? getScrollContainer(firstHeading) : null;
      const containerTop = scrollContainer && scrollContainer !== document.scrollingElement
          ? scrollContainer.getBoundingClientRect().top
          : 0;
      const offset = scrollContainer ? getStickyHeaderOffset(scrollContainer) : 100;

      for (let i = headings.length - 1; i >= 0; i--) {
        const heading = headings[i];
        if (heading && heading.getBoundingClientRect().top - containerTop <= offset) {
          setActiveId(heading.id);
          break;
        }
      }
    };

    const firstHeading = tocItems[0] ? document.getElementById(tocItems[0].id) : null;
    const scrollContainer = firstHeading ? getScrollContainer(firstHeading) : window;

    scrollContainer.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => scrollContainer.removeEventListener('scroll', handleScroll);
  }, [tocItems]);

  if (tocItems.length === 0) {
    return null;
  }

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className="fixed top-4 right-4 z-50 p-2 bg-[var(--background)] border border-gray-300 dark:border-gray-600 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
        title={isOpen ? 'Close Table of Contents' : 'Open Table of Contents'}
      >
        <svg
          className="w-5 h-5 text-gray-600 dark:text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 12h8m-8 6h16"
          />
        </svg>
      </button>

      {/* Sidebar */}
      <div className={`
        fixed top-0 right-0 h-full w-80 bg-[var(--background)] border-l border-gray-300 dark:border-gray-700 shadow-xl z-40
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        md:w-80 w-72
      `}>
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[var(--foreground)]">Table of Contents</h3>
            <button
              onClick={onToggle}
              className="p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* TOC Items */}
        <nav className="p-4 overflow-y-auto h-full pb-20">
          <ul className="space-y-1">
            {tocItems.map((item, index) => (
              <li key={index}>
                <button
                  onClick={() => scrollToSection(item.id)}
                  className={`
                    w-full text-left px-2 py-1.5 text-sm rounded-md transition-colors
                    ${activeId === item.id
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-l-2 border-blue-500'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }
                  `}
                  style={{
                    paddingLeft: `${(item.level - 1) * 12 + 8}px`,
                    fontSize: item.level === 1 ? '0.875rem' : '0.8125rem',
                    fontWeight: item.level === 1 ? '500' : '400'
                  }}
                >
                  {item.text}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Overlay for mobile */}
      {isOpen && window.innerWidth < 768 && (
        <div
          className="fixed inset-0 bg-black opacity-50 z-30"
          onClick={onToggle}
        />
      )}
    </>
  );
}
