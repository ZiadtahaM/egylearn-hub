import { useState, useRef, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useListChannels, useListMessages, useSendMessage } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import Layout from "@/components/Layout";
import {
  MessageSquare, Send, Hash, Plus, Search, Mic,
  Paperclip, Smile, Pin, Users, Info, ChevronRight,
  BookOpen, Video, Megaphone
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const CHANNEL_ICONS: Record<string, React.ComponentType<any>> = {
  announcement: Megaphone,
  lecture: Video,
  course: BookOpen,
};

function ChannelItem({ ch, selected, onClick }: { ch: any; selected: boolean; onClick: () => void }) {
  const Icon = CHANNEL_ICONS[ch.type] || Hash;
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 text-left group",
        selected
          ? "bg-primary/10 text-primary"
          : "hover:bg-muted/60 text-sidebar-foreground"
      )}
    >
      <div className={cn(
        "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
        selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
      )}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-semibold truncate">{ch.name}</p>
          {ch.type === "announcement" && (
            <Badge className="text-[9px] px-1.5 py-0 h-4 bg-amber-100 text-amber-700 border-0">ANN</Badge>
          )}
        </div>
        {ch.lastMessage && (
          <p className="text-xs text-muted-foreground truncate mt-0.5">{ch.lastMessage}</p>
        )}
      </div>
      {ch.unreadCount > 0 && (
        <span className="w-5 h-5 bg-primary rounded-full text-[10px] text-primary-foreground font-bold flex items-center justify-center shrink-0">
          {ch.unreadCount}
        </span>
      )}
    </button>
  );
}

function MessageBubble({ msg, isOwn, showAvatar }: { msg: any; isOwn: boolean; showAvatar: boolean }) {
  const reactions = ["👍", "❤️", "🔥", "😊", "🎯"].slice(0, (msg.id % 3));
  return (
    <div className={cn("flex gap-2.5 items-end group", isOwn && "flex-row-reverse")}>
      {/* Avatar */}
      {!isOwn && (
        <div className="w-7 h-7 shrink-0 mb-1">
          {showAvatar ? (
            <Avatar className="w-7 h-7">
              <AvatarFallback className="text-[10px] bg-primary/10 text-primary font-bold">
                {msg.senderName?.charAt(0)?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
          ) : (
            <div className="w-7 h-7" />
          )}
        </div>
      )}

      <div className={cn("flex flex-col max-w-[72%] md:max-w-[55%]", isOwn && "items-end")}>
        {/* Sender name (for others) */}
        {!isOwn && showAvatar && (
          <span className="text-xs font-semibold text-primary px-1 mb-1">{msg.senderName}</span>
        )}

        {/* Bubble */}
        <div className={cn(
          "px-4 py-2.5 text-sm leading-relaxed shadow-xs",
          isOwn ? "telegram-bubble-own" : "telegram-bubble-other"
        )}>
          {msg.content}
        </div>

        {/* Timestamp + read status */}
        <div className={cn("flex items-center gap-1 mt-1 px-1", isOwn && "flex-row-reverse")}>
          <span className="text-[10px] text-muted-foreground">{format(new Date(msg.createdAt), "h:mm a")}</span>
        </div>

        {/* Reactions (Telegram/Facebook style) */}
        {reactions.length > 0 && (
          <div className={cn("flex gap-1 mt-1 px-1", isOwn && "flex-row-reverse")}>
            {reactions.map(r => (
              <button key={r} className="reaction-pill text-base leading-none py-0.5 px-2">
                {r}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Own avatar */}
      {isOwn && (
        <Avatar className="w-7 h-7 shrink-0 mb-1">
          <AvatarFallback className="text-[10px] bg-primary text-primary-foreground font-bold">
            You
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}

function EmptyChat() {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="text-center max-w-xs">
        <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <MessageSquare className="w-10 h-10 text-primary" />
        </div>
        <h3 className="font-bold text-foreground text-lg mb-1">Community Chat</h3>
        <p className="text-sm text-muted-foreground mb-1">Connect with teachers and fellow students</p>
        <p className="text-sm text-muted-foreground" dir="rtl">تواصل مع المعلمين والطلاب</p>
      </div>
    </div>
  );
}

export default function Messages() {
  const { user } = useAuth();
  const [selectedChannel, setSelectedChannel] = useState<number | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [channelSearch, setChannelSearch] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: channelsData } = useListChannels();
  const { data: messagesData, refetch } = useListMessages(
    { channelId: selectedChannel!, page: 1, limit: 50 },
    { query: { enabled: !!selectedChannel } }
  );

  const sendMutation = useSendMessage({
    mutation: {
      onSuccess: () => {
        setNewMessage("");
        refetch();
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
      },
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messagesData?.messages]);

  const handleSend = () => {
    if (!newMessage.trim() || !selectedChannel) return;
    sendMutation.mutate({ data: { channelId: selectedChannel, content: newMessage.trim() } });
  };

  const filteredChannels = channelsData?.channels.filter(ch =>
    !channelSearch || ch.name.toLowerCase().includes(channelSearch.toLowerCase())
  ) ?? [];

  const selectedChannelData = channelsData?.channels.find(c => c.id === selectedChannel);
  const messages = messagesData?.messages ?? [];

  return (
    <Layout>
      <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden bg-background">
        {/* ── Channel sidebar ──────────────────────────────── */}
        <div className={cn(
          "w-72 bg-sidebar border-r border-sidebar-border flex flex-col shrink-0",
          "hidden md:flex"
        )}>
          {/* Header */}
          <div className="px-4 pt-5 pb-3 border-b border-sidebar-border">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="font-bold text-foreground text-base">Community</h2>
                <p className="text-xs text-muted-foreground" dir="rtl">المجتمع التعليمي</p>
              </div>
              <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground hover:text-primary">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {/* Channel search */}
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                placeholder="Search channels..."
                value={channelSearch}
                onChange={e => setChannelSearch(e.target.value)}
                className="pl-8 h-8 text-xs bg-muted/60 border-0 focus-visible:ring-1 rounded-lg"
              />
            </div>
          </div>

          {/* Channel list */}
          <ScrollArea className="flex-1 p-2">
            {filteredChannels.length === 0 && (
              <div className="flex flex-col items-center py-8 text-muted-foreground">
                <MessageSquare className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-xs">No channels yet</p>
              </div>
            )}
            <div className="space-y-0.5">
              {filteredChannels.map(ch => (
                <ChannelItem
                  key={ch.id}
                  ch={ch}
                  selected={selectedChannel === ch.id}
                  onClick={() => setSelectedChannel(ch.id)}
                />
              ))}
            </div>
          </ScrollArea>

          {/* Bottom user info */}
          <div className="p-3 border-t border-sidebar-border">
            <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl bg-muted/40">
              <Avatar className="w-7 h-7">
                <AvatarFallback className="text-[9px] bg-primary text-primary-foreground font-bold">
                  {user?.name?.charAt(0)?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-foreground truncate">{user?.name}</p>
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                  <p className="text-[10px] text-muted-foreground">Online</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Main chat area ───────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0">
          {!selectedChannel ? (
            <EmptyChat />
          ) : (
            <>
              {/* Chat header */}
              <div className="h-14 bg-card border-b border-card-border flex items-center px-5 gap-3 shrink-0">
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  {selectedChannelData?.type === "announcement" ? (
                    <Megaphone className="w-4 h-4 text-primary" />
                  ) : (
                    <Hash className="w-4 h-4 text-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-sm text-foreground">{selectedChannelData?.name}</p>
                    {selectedChannelData?.type === "announcement" && (
                      <Badge className="text-[9px] px-1.5 bg-amber-100 text-amber-700 border-0">Announcement</Badge>
                    )}
                  </div>
                  {selectedChannelData?.nameAr && (
                    <p className="text-xs text-muted-foreground" dir="rtl">{selectedChannelData.nameAr}</p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground hover:text-foreground">
                    <Pin className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground hover:text-foreground">
                    <Users className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground hover:text-foreground">
                    <Info className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-1 max-w-3xl mx-auto">
                  {messages.length === 0 && (
                    <div className="flex flex-col items-center py-16 text-muted-foreground">
                      <MessageSquare className="w-12 h-12 mb-3 opacity-20" />
                      <p className="text-sm font-medium">No messages yet</p>
                      <p className="text-xs text-muted-foreground">Start the conversation!</p>
                    </div>
                  )}
                  {messages.map((msg, i) => {
                    const isOwn = msg.senderId === user?.id;
                    const prevMsg = messages[i - 1];
                    const showAvatar = !prevMsg || prevMsg.senderId !== msg.senderId;
                    return (
                      <div key={msg.id} className={cn(showAvatar && i > 0 && "mt-3")}>
                        <MessageBubble msg={msg} isOwn={isOwn} showAvatar={showAvatar} />
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              {/* Input bar (Telegram-style) */}
              <div className="p-3 border-t border-border bg-card shrink-0">
                <div className="flex items-center gap-2 max-w-3xl mx-auto">
                  <Button variant="ghost" size="icon" className="w-9 h-9 text-muted-foreground shrink-0">
                    <Paperclip className="w-4 h-4" />
                  </Button>
                  <div className="flex-1 relative">
                    <Input
                      placeholder="Write a message..."
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSend();
                        }
                      }}
                      className="pr-10 h-10 rounded-xl bg-muted/60 border-0 focus-visible:ring-1 text-sm"
                    />
                    <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 text-muted-foreground">
                      <Smile className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <Button
                    onClick={handleSend}
                    disabled={!newMessage.trim() || sendMutation.isPending}
                    size="icon"
                    className="w-10 h-10 rounded-xl shrink-0"
                  >
                    {newMessage.trim() ? (
                      <Send className="w-4 h-4" />
                    ) : (
                      <Mic className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
