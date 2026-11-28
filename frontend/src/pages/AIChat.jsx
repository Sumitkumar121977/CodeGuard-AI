
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    Bot,
    Send,
    Plus,
    MessageCircle,
    Code2,
    Sparkles,
    Trash2,
    ArrowLeft,
    LoaderCircle,
    User,
    ShieldCheck,
} from "lucide-react";
import api from "../services/api";

const suggestions = [
    {
        title: "Explain a concept",
        prompt: "Explain the difference between an array and a linked list in C++ with examples.",
        icon: Code2,
    },
    {
        title: "Debug my code",
        prompt: "How should I approach debugging a program that produces the wrong output?",
        icon: Bot,
    },
    {
        title: "Improve security",
        prompt: "What are the most common security vulnerabilities in web applications, and how can I prevent them?",
        icon: ShieldCheck,
    },
    {
        title: "DSA preparation",
        prompt: "Give me a practical strategy to improve my data structures and algorithms problem-solving skills.",
        icon: Sparkles,
    },
];

import Landing3D from "../components/Landing3D";

function AIChat() {
    const location = useLocation();
    const navigate = useNavigate();

    const reviewContext = location.state?.reviewContext || null;
    const initialPrompt = location.state?.initialPrompt || "";

    const [chats, setChats] = useState([]);
    const [chatId, setChatId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [error, setError] = useState("");

    const bottomRef = useRef(null);
    const inputRef = useRef(null);
    const initialPromptSent = useRef(false);

    useEffect(() => {
        loadChats();
    }, []);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    useEffect(() => {
        if (
            initialPrompt &&
            reviewContext &&
            !initialPromptSent.current
        ) {
            initialPromptSent.current = true;
            sendMessage(initialPrompt);
        }
    }, [initialPrompt, reviewContext]);

    async function loadChats() {
        try {
            setHistoryLoading(true);

            const response = await api.get("/chat");

            if (response.data.success) {
                setChats(response.data.chats || []);
            }
        } catch (err) {
            console.error("Unable to load chats:", err);
        } finally {
            setHistoryLoading(false);
        }
    }

    async function openChat(id) {
        if (loading) return;

        try {
            setError("");

            const response = await api.get(`/chat/${id}`);

            if (response.data.success) {
                const chat = response.data.chat;

                setChatId(chat.id);
                setMessages(
                    Array.isArray(chat.messages) ? chat.messages : []
                );
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to open this conversation."
            );
        }
    }

    function startNewChat() {
        if (loading) return;

        setChatId(null);
        setMessages([]);
        setInput("");
        setError("");

        navigate("/ai-chat", { replace: true, state: null });
        initialPromptSent.current = false;

        setTimeout(() => inputRef.current?.focus(), 50);
    }

    async function sendMessage(textOverride) {
        const message = (textOverride ?? input).trim();

        if (!message || loading) return;

        setInput("");
        setError("");

        const temporaryUserMessage = {
            role: "user",
            content: message,
            timestamp: new Date().toISOString(),
        };

        setMessages((previous) => [
            ...previous,
            temporaryUserMessage,
        ]);

        setLoading(true);

        try {
            const payload = {
                message,
                ...(chatId ? { chatId } : {}),
                ...(!chatId && reviewContext?.reviewId
                    ? { reviewId: reviewContext.reviewId }
                    : {}),
            };

            const response = await api.post("/chat", payload);

            if (response.data.success) {
                setChatId(response.data.chatId);

                setMessages(response.data.messages || []);

                await loadChats();
            } else {
                throw new Error("AI response was unsuccessful.");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to get an AI response. Please try again."
            );

            setMessages((previous) =>
                previous.filter(
                    (item) => item !== temporaryUserMessage
                )
            );

            setInput(message);
        } finally {
            setLoading(false);
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    }

    function handleSubmit(event) {
        event.preventDefault();
        sendMessage();
    }

    function handleKeyDown(event) {
        if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
        ) {
            event.preventDefault();
            sendMessage();
        }
    }

    function formatMessage(content) {
        // Simple text rendering; never render AI content as raw HTML.
        return content.split(/(```[\s\S]*?```)/g).map((part, index) => {
            if (part.startsWith("```") && part.endsWith("```")) {
                const firstNewline = part.indexOf("\n");
                const code = firstNewline >= 0
                    ? part.slice(firstNewline + 1, -3)
                    : part.slice(3, -3);

                return (
                    <pre className="cg-code-block" key={index}>
                        <code>{code}</code>
                    </pre>
                );
            }

            return (
                <span key={index} className="cg-message-text">
                    {part}
                </span>
            );
        });
    }

    return (
        <div className="cg-chat-app">
            <Landing3D />
            <style>{`
                .cg-chat-app {
                    display: flex;
                    height: 100vh;
                    min-height: 500px;
                    overflow: hidden;
                    background: #080d18;
                    color: #e5e7eb;
                    font-family: Inter, system-ui, sans-serif;
                }
                .cg-chat-sidebar {
                    width: 280px;
                    flex-shrink: 0;
                    display: flex;
                    flex-direction: column;
                    padding: 22px 16px;
                    border-right: 1px solid #202a3b;
                    background: #0c1321;
                }
                .cg-chat-brand {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 0 8px;
                    margin-bottom: 28px;
                }
                .cg-chat-brand-icon {
                    display: grid;
                    place-items: center;
                    width: 40px;
                    height: 40px;
                    border-radius: 12px;
                    background: linear-gradient(135deg,#6366f1,#8b5cf6);
                }
                .cg-chat-brand strong {
                    display: block;
                    font-size: 16px;
                    color: white;
                }
                .cg-chat-brand small {
                    display: block;
                    color: #8b9ab3;
                    margin-top: 3px;
                }
                .cg-chat-new, .cg-chat-nav, .cg-chat-history-item {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    width: 100%;
                    border: 1px solid transparent;
                    border-radius: 10px;
                    padding: 11px 12px;
                    color: #b9c5d8;
                    background: transparent;
                    text-align: left;
                    cursor: pointer;
                    font-size: 13px;
                    text-decoration: none;
                }
                .cg-chat-new {
                    justify-content: center;
                    background: #6366f1;
                    color: white;
                    font-weight: 600;
                    margin-bottom: 22px;
                }
                .cg-chat-nav:hover, .cg-chat-history-item:hover {
                    background: #182236;
                    color: white;
                }
                .cg-chat-section-label {
                    margin: 8px 10px;
                    color: #71819b;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    font-size: 10px;
                    font-weight: 700;
                }
                .cg-chat-history {
                    flex: 1;
                    overflow-y: auto;
                }
                .cg-chat-history-item {
                    overflow: hidden;
                    white-space: nowrap;
                    text-overflow: ellipsis;
                }
                .cg-chat-history-item span {
                    overflow: hidden;
                    white-space: nowrap;
                    text-overflow: ellipsis;
                }
                .cg-chat-sidebar-bottom {
                    border-top: 1px solid #202a3b;
                    padding-top: 14px;
                }
                .cg-chat-user {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 12px 8px 0;
                    color: #9eacc2;
                    font-size: 12px;
                }
                .cg-chat-user-avatar {
                    display: grid;
                    place-items: center;
                    width: 34px;
                    height: 34px;
                    border-radius: 50%;
                    background: #202d45;
                    color: #c7d2fe;
                }
                .cg-chat-main {
                    flex: 1;
                    min-width: 0;
                    display: flex;
                    flex-direction: column;
                }
                .cg-chat-header {
                    height: 68px;
                    flex-shrink: 0;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 0 28px;
                    border-bottom: 1px solid #202a3b;
                }
                .cg-chat-header h1 {
                    margin: 0;
                    font-size: 16px;
                    color: white;
                }
                .cg-chat-status {
                    display: flex;
                    align-items: center;
                    gap: 7px;
                    color: #9eacc2;
                    font-size: 12px;
                }
                .cg-chat-status-dot {
                    width: 7px;
                    height: 7px;
                    border-radius: 50%;
                    background: #34d399;
                }
                .cg-chat-context {
                    margin: 14px auto 0;
                    width: min(820px, calc(100% - 40px));
                    padding: 10px 13px;
                    border: 1px solid #4844a0;
                    background: #171735;
                    border-radius: 10px;
                    color: #c7d2fe;
                    font-size: 12px;
                }
                .cg-chat-messages {
                    flex: 1;
                    overflow-y: auto;
                    padding: 28px 20px;
                }
                .cg-chat-inner {
                    max-width: 820px;
                    margin: 0 auto;
                }
                .cg-chat-welcome {
                    min-height: 100%;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    padding: 20px 0;
                }
                .cg-chat-hero-icon {
                    width: 58px;
                    height: 58px;
                    display: grid;
                    place-items: center;
                    border: 1px solid #4540a0;
                    border-radius: 18px;
                    background: #1b1b43;
                    color: #a5b4fc;
                    margin-bottom: 22px;
                }
                .cg-chat-welcome h2 {
                    color: white;
                    font-size: clamp(26px, 3vw, 36px);
                    letter-spacing: -1px;
                    margin: 0 0 12px;
                }
                .cg-chat-welcome p {
                    color: #94a3b8;
                    line-height: 1.7;
                    margin: 0;
                    max-width: 560px;
                    font-size: 14px;
                }
                .cg-chat-suggestions {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0,1fr));
                    gap: 12px;
                    margin-top: 30px;
                }
                .cg-chat-suggestion {
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                    border: 1px solid #27344a;
                    border-radius: 12px;
                    padding: 16px;
                    background: #0e1727;
                    color: #dbe4f3;
                    text-align: left;
                    cursor: pointer;
                }
                .cg-chat-suggestion:hover {
                    border-color: #6366f1;
                    background: #141e34;
                }
                .cg-chat-suggestion-icon {
                    color: #a5b4fc;
                    margin-top: 2px;
                }
                .cg-chat-suggestion strong {
                    display: block;
                    font-size: 13px;
                    margin-bottom: 6px;
                }
                .cg-chat-suggestion small {
                    display: block;
                    color: #8d9cb3;
                    font-size: 11px;
                    line-height: 1.6;
                }
                .cg-chat-message {
                    display: flex;
                    gap: 12px;
                    margin-bottom: 25px;
                    align-items: flex-start;
                }
                .cg-chat-message-avatar {
                    flex-shrink: 0;
                    display: grid;
                    place-items: center;
                    width: 32px;
                    height: 32px;
                    border-radius: 10px;
                    background: #202c43;
                    color: #c7d2fe;
                }
                .cg-chat-message.assistant .cg-chat-message-avatar {
                    background: #29245c;
                    color: #c4b5fd;
                }
                .cg-chat-message-body {
                    min-width: 0;
                    flex: 1;
                }
                .cg-chat-message-name {
                    font-size: 12px;
                    font-weight: 700;
                    color: #cbd5e1;
                    margin: 2px 0 8px;
                }
                .cg-chat-message-content {
                    font-size: 13px;
                    line-height: 1.8;
                    color: #d1d9e6;
                    overflow-wrap: anywhere;
                }
                .cg-message-text {
                    white-space: pre-wrap;
                }
                .cg-code-block {
                    overflow-x: auto;
                    padding: 15px;
                    margin: 12px 0;
                    border-radius: 10px;
                    border: 1px solid #28364d;
                    background: #060b13;
                    color: #a7f3d0;
                    font-size: 12px;
                    line-height: 1.7;
                }
                .cg-chat-typing {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    color: #9eacc2;
                    font-size: 12px;
                    padding: 8px 0;
                }
                .cg-chat-composer-area {
                    flex-shrink: 0;
                    padding: 12px 20px 18px;
                    background: linear-gradient(transparent,#080d18 20%);
                }
                .cg-chat-composer {
                    max-width: 820px;
                    margin: 0 auto;
                    border: 1px solid #354158;
                    background: #101929;
                    border-radius: 15px;
                    padding: 10px;
                    display: flex;
                    align-items: flex-end;
                    gap: 10px;
                }
                .cg-chat-composer:focus-within {
                    border-color: #6366f1;
                }
                .cg-chat-composer textarea {
                    flex: 1;
                    min-width: 0;
                    max-height: 150px;
                    resize: vertical;
                    border: none;
                    outline: none;
                    background: transparent;
                    color: white;
                    padding: 8px;
                    font: inherit;
                    font-size: 13px;
                }
                .cg-chat-composer textarea::placeholder {
                    color: #71819b;
                }
                .cg-chat-send {
                    display: grid;
                    place-items: center;
                    width: 38px;
                    height: 38px;
                    flex-shrink: 0;
                    border: none;
                    border-radius: 10px;
                    background: #6366f1;
                    color: white;
                    cursor: pointer;
                }
                .cg-chat-send:disabled {
                    opacity: .45;
                    cursor: not-allowed;
                }
                .cg-chat-disclaimer {
                    text-align: center;
                    color: #65758e;
                    font-size: 10px;
                    margin: 9px 0 0;
                }
                .cg-chat-error {
                    max-width: 820px;
                    margin: 0 auto 10px;
                    color: #fca5a5;
                    font-size: 12px;
                }
                .cg-chat-empty-history {
                    color: #71819b;
                    font-size: 12px;
                    padding: 8px 12px;
                }
                .cg-chat-back-mobile {
                    display: none;
                    border: 0;
                    background: transparent;
                    color: #aab8cc;
                    cursor: pointer;
                }
                /* Monochrome, readable chat workspace */
                .cg-chat-app { position: relative; isolation: isolate; background: #fff !important; color: #17191b !important; }
                .cg-chat-app > .landing-3d-background { position: absolute !important; inset: 0 !important; z-index: 0 !important; opacity: .16 !important; }
                .cg-chat-sidebar, .cg-chat-main { position: relative; z-index: 1; }
                .cg-chat-sidebar { background: #fff !important; border-right: 1px solid #e5e7eb !important; }
                .cg-chat-brand strong, .cg-chat-header h1 { color: #17191b !important; }
                .cg-chat-brand small, .cg-chat-section-label, .cg-chat-user,
                .cg-chat-status, .cg-chat-typing, .cg-chat-empty-history { color: #666 !important; }
                .cg-chat-brand-icon, .cg-chat-new, .cg-chat-send { background: #17191b !important; color: #fff !important; }
                .cg-chat-nav, .cg-chat-history-item { color: #444 !important; }
                .cg-chat-nav:hover, .cg-chat-history-item:hover { background: #f2f2f2 !important; color: #111 !important; }
                .cg-chat-sidebar-bottom, .cg-chat-header { border-color: #e5e7eb !important; }
                .cg-chat-user-avatar, .cg-chat-message-avatar, .cg-chat-hero-icon { background: #f1f1f1 !important; color: #222 !important; border-color: #ddd !important; }
                .cg-chat-main { background: rgba(255,255,255,.96) !important; }
                .cg-chat-header { background: #fff !important; }
                .cg-chat-context { background: #f5f5f5 !important; border-color: #ddd !important; color: #333 !important; }
                .cg-chat-context div { color: #666 !important; }
                .cg-chat-welcome h2 { color: #17191b !important; }
                .cg-chat-welcome p, .cg-chat-suggestion small { color: #666 !important; }
                .cg-chat-suggestion { background: #fff !important; color: #222 !important; border-color: #e1e1e1 !important; }
                .cg-chat-suggestion:hover { background: #f7f7f7 !important; border-color: #aaa !important; }
                .cg-chat-suggestion-icon, .cg-chat-message-name { color: #333 !important; }
                .cg-chat-message-content { color: #252525 !important; }
                .cg-chat-message.assistant .cg-chat-message-avatar { background: #17191b !important; color: #fff !important; }
                .cg-chat-composer-area { background: linear-gradient(transparent,#fff 22%) !important; }
                .cg-chat-composer { background: #fff !important; border-color: #d5d5d5 !important; }
                .cg-chat-composer:focus-within { border-color: #555 !important; }
                .cg-chat-composer textarea { color: #17191b !important; }
                .cg-chat-composer textarea::placeholder, .cg-chat-disclaimer { color: #777 !important; }
                .cg-chat-error { color: #a11 !important; background: #fff4f4; border: 1px solid #f0cccc; border-radius: 8px; padding: 9px 12px; }
                .cg-chat-code-block, .cg-code-block { background: #17191b !important; color: #fff !important; }
                @media(max-width: 760px) {
                    .cg-chat-sidebar {
                        width: 62px;
                        padding: 18px 7px;
                    }
                    .cg-chat-brand {
                        justify-content: center;
                        padding: 0;
                    }
                    .cg-chat-brand-text, .cg-chat-new-label,
                    .cg-chat-nav span, .cg-chat-section-label,
                    .cg-chat-history, .cg-chat-user-details {
                        display: none;
                    }
                    .cg-chat-new, .cg-chat-nav {
                        justify-content: center;
                        padding: 12px 4px;
                    }
                    .cg-chat-user {
                        justify-content: center;
                        padding: 12px 0 0;
                    }
                    .cg-chat-header {
                        padding: 0 15px;
                    }
                    .cg-chat-messages {
                        padding: 20px 14px;
                    }
                    .cg-chat-suggestions {
                        grid-template-columns: 1fr;
                    }
                    .cg-chat-composer-area {
                        padding: 10px 12px 14px;
                    }
                    .cg-chat-context {
                        width: calc(100% - 24px);
                    }
                }
            `}</style>

            <aside className="cg-chat-sidebar">
                <div className="cg-chat-brand">
                    <div className="cg-chat-brand-icon">
                        <ShieldCheck size={22} />
                    </div>
                    <div className="cg-chat-brand-text">
                        <strong>CodeGuard AI</strong>
                        <small>Developer workspace</small>
                    </div>
                </div>

                <button
                    className="cg-chat-new"
                    onClick={startNewChat}
                    title="Start a new chat"
                >
                    <Plus size={17} />
                    <span className="cg-chat-new-label">New Chat</span>
                </button>

                <button
                    className="cg-chat-nav"
                    onClick={() => navigate("/dashboard")}
                >
                    <ArrowLeft size={17} />
                    <span>Dashboard</span>
                </button>

                <div className="cg-chat-section-label">Your conversations</div>

                <div className="cg-chat-history">
                    {historyLoading ? (
                        <div className="cg-chat-empty-history">
                            Loading chats...
                        </div>
                    ) : chats.length === 0 ? (
                        <div className="cg-chat-empty-history">
                            Your conversations will appear here.
                        </div>
                    ) : (
                        chats.map((chat) => (
                            <button
                                key={chat.id}
                                className="cg-chat-history-item"
                                onClick={() => openChat(chat.id)}
                                title={chat.title}
                            >
                                <MessageCircle size={15} />
                                <span>{chat.title}</span>
                            </button>
                        ))
                    )}
                </div>

                <div className="cg-chat-sidebar-bottom">
                    <button
                        className="cg-chat-nav"
                        onClick={() => navigate("/settings")}
                    >
                        <User size={17} />
                        <span>Settings</span>
                    </button>

                    <div className="cg-chat-user">
                        <div className="cg-chat-user-avatar">
                            <Bot size={17} />
                        </div>
                        <div className="cg-chat-user-details">
                            <strong>CodeGuard User</strong>
                            <div style={{ marginTop: 4 }}>
                                AI workspace
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            <main className="cg-chat-main">
                <header className="cg-chat-header">
                    <div>
                        <h1>AI Assistant</h1>
                        <div className="cg-chat-status" style={{ marginTop: 6 }}>
                            <span className="cg-chat-status-dot" />
                            Ready to help
                        </div>
                    </div>

                    <button
                        className="cg-chat-nav"
                        style={{ width: "auto" }}
                        onClick={startNewChat}
                    >
                        <Plus size={16} />
                        <span>New conversation</span>
                    </button>
                </header>

                {reviewContext && (
                    <div className="cg-chat-context">
                        <strong>Review context active</strong>
                        {" · "}
                        {reviewContext.fileName || "Code review"}
                        {reviewContext.language
                            ? ` · ${reviewContext.language}`
                            : ""}
                        {typeof reviewContext.score === "number"
                            ? ` · Score ${reviewContext.score}/100`
                            : ""}
                        <div style={{ marginTop: 5, color: "#a5b4fc" }}>
                            Ask questions about this review, its issues, and potential fixes.
                        </div>
                    </div>
                )}

                <section className="cg-chat-messages">
                    <div className="cg-chat-inner">
                        {messages.length === 0 ? (
                            <div className="cg-chat-welcome">
                                <div className="cg-chat-hero-icon">
                                    <Bot size={30} />
                                </div>

                                <h2>
                                    {reviewContext
                                        ? "Let's improve your code."
                                        : "What are we building today?"}
                                </h2>

                                <p>
                                    {reviewContext
                                        ? "I can help explain detected issues, understand security risks, and discuss potential fixes for your code review."
                                        : "Ask questions, debug code, learn DSA, explore software development, or get help understanding a difficult programming concept."}
                                </p>

                                <div className="cg-chat-suggestions">
                                    {suggestions.map((item) => {
                                        const Icon = item.icon;

                                        return (
                                            <button
                                                key={item.title}
                                                className="cg-chat-suggestion"
                                                onClick={() => sendMessage(item.prompt)}
                                                disabled={loading}
                                            >
                                                <Icon
                                                    size={19}
                                                    className="cg-chat-suggestion-icon"
                                                />
                                                <div>
                                                    <strong>{item.title}</strong>
                                                    <small>{item.prompt}</small>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : (
                            messages.map((message, index) => (
                                <div
                                    className={`cg-chat-message ${message.role}`}
                                    key={`${index}-${message.timestamp || ""}`}
                                >
                                    <div className="cg-chat-message-avatar">
                                        {message.role === "user" ? (
                                            <User size={17} />
                                        ) : (
                                            <Bot size={17} />
                                        )}
                                    </div>

                                    <div className="cg-chat-message-body">
                                        <div className="cg-chat-message-name">
                                            {message.role === "user"
                                                ? "You"
                                                : "CodeGuard AI"}
                                        </div>

                                        <div className="cg-chat-message-content">
                                            {formatMessage(message.content)}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}

                        {loading && (
                            <div className="cg-chat-typing">
                                <LoaderCircle size={16} className="cg-chat-spinner" />
                                CodeGuard AI is thinking...
                            </div>
                        )}

                        <div ref={bottomRef} />
                    </div>
                </section>

                <div className="cg-chat-composer-area">
                    {error && (
                        <div className="cg-chat-error">{error}</div>
                    )}

                    <form
                        className="cg-chat-composer"
                        onSubmit={handleSubmit}
                    >
                        <textarea
                            ref={inputRef}
                            value={input}
                            onChange={(event) => setInput(event.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask a programming question..."
                            rows={2}
                            maxLength={10000}
                            disabled={loading}
                        />

                        <button
                            className="cg-chat-send"
                            type="submit"
                            disabled={!input.trim() || loading}
                            aria-label="Send message"
                            title="Send message"
                        >
                            {loading ? (
                                <LoaderCircle size={18} />
                            ) : (
                                <Send size={18} />
                            )}
                        </button>
                    </form>

                    <p className="cg-chat-disclaimer">
                        AI can make mistakes. Review important code and security suggestions before using them.
                    </p>
                </div>
            </main>
        </div>
    );
}

export default AIChat;

