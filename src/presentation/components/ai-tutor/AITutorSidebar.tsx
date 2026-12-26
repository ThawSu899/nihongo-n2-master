import React from 'react';
import { Plus, Search, MessageSquare, Check, X, Edit2, Trash2 } from 'lucide-react';
import { AIChatSession } from '../../../data/db/dexie-db';
import { Button } from '../ui/Button';

interface AITutorSidebarProps {
  sessions: AIChatSession[];
  activeSessionId: string;
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  editingSessionId: string | null;
  editingTitle: string;
  onEditingTitleChange: (val: string) => void;
  onCreateNewSession: () => void;
  onCloseSidebar: () => void;
  onSelectSession: (session: AIChatSession) => void;
  onStartRename: (session: AIChatSession, e: React.MouseEvent) => void;
  onSaveRename: (sessionId: string) => void;
  onCancelRename: () => void;
  onDeleteSession: (sessionId: string, e: React.MouseEvent) => void;
}

export const AITutorSidebar: React.FC<AITutorSidebarProps> = React.memo(
  ({
    sessions,
    activeSessionId,
    searchQuery,
    onSearchQueryChange,
    editingSessionId,
    editingTitle,
    onEditingTitleChange,
    onCreateNewSession,
    onCloseSidebar,
    onSelectSession,
    onStartRename,
    onSaveRename,
    onCancelRename,
    onDeleteSession,
  }) => {
    return (
      <aside
        data-testid="aitutor-chatlist-sidebar"
        className="absolute inset-y-0 left-0 z-20 md:static w-64 border-r border-border bg-[var(--surface-subtle)] flex flex-col shrink-0 min-h-0 shadow-lg md:shadow-none"
      >
        {/* New Chat Button + Mobile Close */}
        <div className="p-2.5 border-b border-border flex items-center gap-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            fullWidth
            onClick={onCreateNewSession}
            leftIcon={<Plus className="w-4 h-4" />}
            className="font-myanmar leading-[1.68]"
          >
            <span className="py-0.5">စကားပြောဆိုမှုအသစ် (+ New)</span>
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="xs"
            onClick={onCloseSidebar}
            className="md:hidden shrink-0"
            title="Hide Chat List"
            aria-label="Hide Chat List"
          >
            <X className="w-3.5 h-3.5" />
          </Button>
        </div>

        {/* Session Search Input */}
        <div className="px-3 py-2 border-b border-border">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
            <input
              type="text"
              aria-label="Search conversations"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="စကားပြောဆိုမှု ရှာဖွေမည်..."
              className="w-full pl-8 pr-2.5 py-2 text-xs bg-card border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-indigo-500 font-myanmar leading-[1.68]"
            />
          </div>
        </div>

        {/* Scrollable Session List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {sessions.length === 0 ? (
            <div className="p-4 text-center text-xs text-muted-foreground font-myanmar leading-[1.68] py-1">
              စကားပြောဆိုမှု မတွေ့ရှိပါ
            </div>
          ) : (
            sessions.map((session) => {
              const isActive = session.id === activeSessionId;
              const isEditing = editingSessionId === session.id;

              return (
                <div
                  key={session.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => !isEditing && onSelectSession(session)}
                  onKeyDown={(e) => {
                    if (!isEditing && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onSelectSession(session);
                    }
                  }}
                  className={`group relative flex items-center justify-between p-2.5 rounded-xl text-xs transition cursor-pointer ${
                    isActive
                      ? 'bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)] border border-[var(--tone-indigo-border)] font-medium shadow-2xs'
                      : 'text-foreground hover:bg-card border border-transparent'
                  }`}
                >
                  <div className="flex items-start space-x-2 min-w-0 flex-1">
                    <MessageSquare className="w-3.5 h-3.5 shrink-0 mt-0.5 text-muted-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                    <div className="min-w-0 flex-1">
                      {isEditing ? (
                        <div
                          className="flex items-center space-x-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            aria-label="Rename conversation title"
                            value={editingTitle}
                            onChange={(e) => onEditingTitleChange(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') onSaveRename(session.id);
                              if (e.key === 'Escape') onCancelRename();
                            }}
                            autoFocus
                            className="w-full text-xs bg-card border border-indigo-500 text-foreground rounded px-1.5 py-0.5"
                          />
                          <button
                            type="button"
                            onClick={() => onSaveRename(session.id)}
                            aria-label="Save session title"
                            title="Save"
                            className="p-1 hover:text-emerald-600"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={onCancelRename}
                            aria-label="Cancel rename"
                            title="Cancel"
                            className="p-1 hover:text-muted-foreground"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <p className="truncate leading-snug">{session.title}</p>
                          <div className="flex items-center space-x-1.5 text-[10px] text-muted-foreground mt-0.5">
                            <span className="uppercase font-mono font-semibold">
                              {session.level}
                            </span>
                            <span>•</span>
                            <span>{session.mode}</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {!isEditing && (
                    <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition shrink-0 ml-1">
                      <button
                        type="button"
                        onClick={(e) => onStartRename(session, e)}
                        className="p-1 rounded hover:bg-[var(--surface-subtle)] text-muted-foreground hover:text-foreground"
                        title="Rename"
                        aria-label="Rename session"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => onDeleteSession(session.id, e)}
                        className="p-1 rounded hover:bg-[var(--tone-rose-bg)] text-muted-foreground hover:text-[var(--tone-rose-fg)]"
                        title="Delete"
                        aria-label="Delete session"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </aside>
    );
  }
);
