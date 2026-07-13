"use client";

import React, { useState } from "react";
import {
  ChefHat,
  Plus,
  MessageSquare,
  Search,
  Settings,
  HelpCircle,
  LogOut,
  User,
  Trash2,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Clock,
  Star,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "@/contexts/theme-context";

interface Conversation {
  id: string;
  title: string;
  preview: string;
  time: string;
  starred?: boolean;
}

const MOCK_CONVERSATIONS: Conversation[] = [
  { id: "1", title: "Spicy Sichuan Noodles", preview: "Make it spicier with chili oil...", time: "Just now", starred: true },
  { id: "2", title: "Creamy Italian Penne", preview: "I want a classic Italian pasta...", time: "2h ago" },
  { id: "3", title: "Healthy Tofu Stir-fry", preview: "Can you make it vegan and low carb...", time: "Yesterday" },
  { id: "4", title: "Classic Beef Bourguignon", preview: "French slow-cooked beef recipe...", time: "2 days ago" },
  { id: "5", title: "Thai Green Curry", preview: "Authentic Thai curry with coconut...", time: "3 days ago" },
  { id: "6", title: "Mushroom Risotto", preview: "Creamy arborio rice with porcini...", time: "Last week" },
  { id: "7", title: "Grilled Salmon Bowl", preview: "Healthy salmon with quinoa...", time: "Last week" },
];

interface NavSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  width: number;
  onResizeStart: (e: React.MouseEvent) => void;
}

export function NavSidebar({ isCollapsed, onToggle, width, onResizeStart }: NavSidebarProps) {
  const { theme, toggleTheme } = useTheme();
  const [activeId, setActiveId] = useState("1");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = MOCK_CONVERSATIONS.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const starred = filtered.filter((c) => c.starred);
  const recent = filtered.filter((c) => !c.starred);

  return (
    <aside
      className={`nav-sidebar ${isCollapsed ? "nav-sidebar--collapsed" : ""}`}
      style={{ width: isCollapsed ? "64px" : `${width}px` }}
    >
      {/* Sidebar Header */}
      <div className="nav-sidebar__header">
        {!isCollapsed && (
          <div className="nav-sidebar__brand">
            <div className="nav-sidebar__brand-logo">
              <ChefHat size={18} className="text-white" />
            </div>
            <div className="flex flex-col">
              <span className="nav-sidebar__brand-name">Gourmet AI</span>
              <span className="nav-sidebar__brand-sub">Culinary Copilot</span>
            </div>
          </div>
        )}
        <button
          onClick={onToggle}
          className="nav-sidebar__toggle-btn"
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      {/* Action Buttons: New Chat & Search */}
      <div className="nav-sidebar__actions">
        {isCollapsed ? (
          <button className="nav-sidebar__new-chat-icon-only" title="New Recipe Chat">
            <Plus size={18} />
          </button>
        ) : (
          <div className="flex gap-2 w-full">
            <button className="nav-sidebar__new-chat-btn">
              <Plus size={16} />
              <span>New chat</span>
            </button>
          </div>
        )}
      </div>

      {/* Search Input Box */}
      {!isCollapsed && (
        <div className="nav-sidebar__search-container">
          <div className="nav-sidebar__search-wrapper">
            <Search size={14} className="nav-sidebar__search-icon" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="nav-sidebar__search-input"
            />
          </div>
        </div>
      )}

      {/* Scrollable Conversation List */}
      <div className="nav-sidebar__scroll-area">
        {!isCollapsed && starred.length > 0 && (
          <div className="nav-sidebar__section">
            <div className="nav-sidebar__section-header">
              <Star size={12} className="text-amber-400 fill-amber-400" />
              <span>Pinned Recipes</span>
            </div>
            <div className="nav-sidebar__section-items">
              {starred.map((conv) => (
                <ConversationItem
                  key={conv.id}
                  conv={conv}
                  isActive={activeId === conv.id}
                  isHovered={hoveredId === conv.id}
                  onSelect={() => setActiveId(conv.id)}
                  onHover={setHoveredId}
                />
              ))}
            </div>
          </div>
        )}

        {!isCollapsed && recent.length > 0 && (
          <div className="nav-sidebar__section">
            <div className="nav-sidebar__section-header">
              <Clock size={12} />
              <span>Recent Chats</span>
            </div>
            <div className="nav-sidebar__section-items">
              {recent.map((conv) => (
                <ConversationItem
                  key={conv.id}
                  conv={conv}
                  isActive={activeId === conv.id}
                  isHovered={hoveredId === conv.id}
                  onSelect={() => setActiveId(conv.id)}
                  onHover={setHoveredId}
                />
              ))}
            </div>
          </div>
        )}

        {isCollapsed && (
          <div className="nav-sidebar__collapsed-list">
            {MOCK_CONVERSATIONS.slice(0, 6).map((conv) => (
              <button
                key={conv.id}
                onClick={() => setActiveId(conv.id)}
                className={`nav-sidebar__collapsed-item ${
                  activeId === conv.id ? "nav-sidebar__collapsed-item--active" : ""
                }`}
                title={conv.title}
              >
                <MessageSquare size={16} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Sidebar Footer */}
      <div className="nav-sidebar__footer">
        {isCollapsed ? (
          <button
            onClick={toggleTheme}
            className="nav-sidebar__collapsed-item"
            title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
            style={{ marginBottom: "8px" }}
          >
            {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        ) : (
          <div className="nav-sidebar__footer-nav">
            <button onClick={toggleTheme} className="nav-sidebar__footer-link">
              {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
              <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>
            </button>
            <button className="nav-sidebar__footer-link">
              <HelpCircle size={15} />
              <span>Help & Support</span>
            </button>
            <button className="nav-sidebar__footer-link">
              <Settings size={15} />
              <span>Settings</span>
            </button>
          </div>
        )}

        {/* User Profile Card */}
        <div className="nav-sidebar__profile-card">
          <div className="nav-sidebar__avatar-container">
            <div className="nav-sidebar__avatar-ring">
              <User size={16} className="text-white" />
            </div>
            <div className="nav-sidebar__avatar-status" />
          </div>
          {!isCollapsed && (
            <div className="nav-sidebar__profile-details">
              <div className="flex items-center gap-1.5">
                <span className="nav-sidebar__profile-name">Chef User</span>
                <span className="nav-sidebar__profile-badge">PRO</span>
              </div>
              <span className="nav-sidebar__profile-email">user@gourmet.ai</span>
            </div>
          )}
          {!isCollapsed && (
            <button className="nav-sidebar__logout-button" title="Sign Out">
              <LogOut size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Draggable Resizer Edge */}
      {!isCollapsed && (
        <div
          onMouseDown={onResizeStart}
          className="nav-sidebar__resizer"
          title="Drag to resize"
        />
      )}
    </aside>
  );
}

// ── Conversation Item ─────────────────────────────────────────────────────────
interface ConversationItemProps {
  conv: Conversation;
  isActive: boolean;
  isHovered: boolean;
  onSelect: () => void;
  onHover: (id: string | null) => void;
}

function ConversationItem({
  conv,
  isActive,
  isHovered,
  onSelect,
  onHover,
}: ConversationItemProps) {
  const [showOptions, setShowOptions] = useState(false);

  return (
    <div
      onClick={onSelect}
      onMouseEnter={() => {
        onHover(conv.id);
        setShowOptions(true);
      }}
      onMouseLeave={() => {
        onHover(null);
        setShowOptions(false);
      }}
      className={`nav-sidebar__conv-row ${
        isActive ? "nav-sidebar__conv-row--active" : ""
      }`}
    >
      <MessageSquare size={14} className="nav-sidebar__conv-row-icon" />
      <div className="nav-sidebar__conv-row-meta">
        <span className="nav-sidebar__conv-row-title">{conv.title}</span>
        <span className="nav-sidebar__conv-row-preview">{conv.preview}</span>
      </div>

      {showOptions ? (
        <div className="nav-sidebar__conv-row-actions">
          <button
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="nav-sidebar__conv-row-action-btn"
            title="More actions"
          >
            <MoreHorizontal size={12} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="nav-sidebar__conv-row-action-btn nav-sidebar__conv-row-action-btn--delete"
            title="Delete chat"
          >
            <Trash2 size={12} />
          </button>
        </div>
      ) : (
        <span className="nav-sidebar__conv-row-time">{conv.time}</span>
      )}
    </div>
  );
}
