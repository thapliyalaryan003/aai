'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * ChatUI — Main conversational interface with text + image input.
 * Sends messages to /api/suggest and displays AI responses with recommendation cards.
 */
export default function ChatUI({ user }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll to bottom on new messages
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Initial greeting
  useEffect(() => {
    const hour = new Date().getHours();
    const name = user?.name || 'there';
    const persona = user?.personaGender === 'male' ? 'Bhai' : 'Didi';
    let greeting;

    if (hour < 10) {
      greeting = `Good morning, ${name}! ☀️ I'm your Aai ${persona}. Have you had breakfast yet? Tell me what you're in the mood for!`;
    } else if (hour < 14) {
      greeting = `Hey ${name}! 🌤️ It's around lunchtime. I'm your Aai ${persona} — what are your lunch plans today?`;
    } else if (hour < 18) {
      greeting = `Hi ${name}! 🍵 Afternoon snack time! I'm your Aai ${persona}. Feeling hungry? Let's pick something healthy!`;
    } else {
      greeting = `Good evening, ${name}! 🌙 I'm your Aai ${persona}. Time to think about dinner — what sounds good tonight?`;
    }

    setMessages([{
      role: 'assistant',
      content: { message: greeting, foodSuggestion: null, behavioralTip: null, nutritionTags: [] },
      timestamp: new Date(),
    }]);
  }, [user]);

  // Get meal context based on current time
  const getMealContext = () => {
    const hour = new Date().getHours();
    if (hour < 10) return 'It is morning/breakfast time.';
    if (hour < 14) return 'It is lunchtime.';
    if (hour < 18) return 'It is afternoon/snack time.';
    return 'It is evening/dinner time.';
  };

  // Handle image selection
  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be under 5MB.');
      return;
    }

    setImagePreview(URL.createObjectURL(file));

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(',')[1];
      setImage({ data: base64, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Send message
  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed && !image) return;
    if (isLoading) return;

    const userMessage = {
      role: 'user',
      content: trimmed,
      image: imagePreview,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const currentImagePreview = imagePreview;
    removeImage();

    try {
      const res = await fetch('/api/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          imageBase64: image?.data || null,
          imageMimeType: image?.mimeType || null,
          userName: user?.name || 'friend',
          personaGender: user?.personaGender || 'female',
          mealContext: getMealContext(),
          history: messages.slice(-6).map((m) => ({
            role: m.role,
            content: typeof m.content === 'string' ? m.content : m.content?.message || '',
          })),
        }),
      });

      if (res.status === 429) {
        setMessages((prev) => [...prev, {
          role: 'assistant',
          content: { message: 'I need a quick breather! 😅 Please try again in a minute.', foodSuggestion: null, behavioralTip: null, nutritionTags: [] },
          timestamp: new Date(),
        }]);
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      setMessages((prev) => [...prev, {
        role: 'assistant',
        content: data,
        timestamp: new Date(),
      }]);
    } catch (err) {
      console.error('Chat error:', err);
      setMessages((prev) => [...prev, {
        role: 'assistant',
        content: { message: 'Oops, something went wrong! Please try again. 🙏', foodSuggestion: null, behavioralTip: null, nutritionTags: [] },
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <section className="chat" aria-label="Chat with Aai">
      {/* Messages Area */}
      <div className="chat__messages" role="log" aria-live="polite" aria-label="Chat messages">
        {messages.map((msg, idx) => (
          <article
            key={idx}
            className={`message message--${msg.role}`}
            aria-label={`${msg.role === 'user' ? 'You' : 'Aai'} said`}
          >
            <div className="message__avatar" aria-hidden="true">
              {msg.role === 'assistant' ? 'आई' : (user?.name?.[0]?.toUpperCase() || '?')}
            </div>
            <div>
              <div className="message__bubble">
                {/* User messages are plain text */}
                {msg.role === 'user' && (
                  <>
                    {msg.content && <p>{msg.content}</p>}
                    {msg.image && (
                      <img
                        className="message__image"
                        src={msg.image}
                        alt="Food image shared by user"
                        loading="lazy"
                      />
                    )}
                  </>
                )}

                {/* Assistant messages have structured content */}
                {msg.role === 'assistant' && (
                  <>
                    <p>
                      {typeof msg.content === 'string' 
                        ? msg.content 
                        : (msg.content?.message || msg.content?.response || msg.content?.text || JSON.stringify(msg.content))}
                    </p>

                    {msg.content?.foodSuggestion && (
                      <div className="reco-card" role="complementary" aria-label="Food recommendation">
                        <div className="reco-card__title">🍽️ Suggestion</div>
                        <p className="reco-card__text">{msg.content.foodSuggestion}</p>

                        {msg.content?.behavioralTip && (
                          <div className="reco-card__section">
                            <div className="reco-card__label">💡 Tip</div>
                            <p className="reco-card__text">{msg.content.behavioralTip}</p>
                          </div>
                        )}

                        {msg.content?.nutritionTags?.length > 0 && (
                          <div className="reco-card__tags" aria-label="Nutrition tags">
                            {msg.content.nutritionTags.map((tag, i) => (
                              <span key={i} className="reco-card__tag">{tag}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {!msg.content?.foodSuggestion && msg.content?.behavioralTip && (
                      <div className="reco-card" role="complementary" aria-label="Health tip">
                        <div className="reco-card__title">💡 Tip</div>
                        <p className="reco-card__text">{msg.content.behavioralTip}</p>
                      </div>
                    )}
                  </>
                )}
              </div>
              <div className="message__time">{formatTime(msg.timestamp)}</div>
            </div>
          </article>
        ))}

        {/* Typing indicator */}
        {isLoading && (
          <div className="message message--assistant" aria-label="Aai is typing">
            <div className="message__avatar" aria-hidden="true">आई</div>
            <div className="message__bubble typing-indicator">
              <span className="typing-indicator__dot" />
              <span className="typing-indicator__dot" />
              <span className="typing-indicator__dot" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="chat__input-area" role="form" aria-label="Send a message">
        {/* Image preview */}
        {imagePreview && (
          <div className="chat__input-preview">
            <img src={imagePreview} alt="Image to send" />
            <button
              className="chat__input-preview-remove"
              onClick={removeImage}
              aria-label="Remove selected image"
            >
              ✕
            </button>
          </div>
        )}

        <div className="chat__input-row">
          <div className="chat__input-wrapper">
            <textarea
              ref={inputRef}
              id="chat-input"
              className="chat__input"
              placeholder="Ask Aai anything about food..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              aria-label="Type your message"
              disabled={isLoading}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageSelect}
              hidden
              aria-hidden="true"
            />
            <button
              className="chat__btn-attach"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Attach a food image"
              disabled={isLoading}
            >
              📷
            </button>
          </div>
          <button
            id="chat-send-btn"
            className="chat__btn-send"
            onClick={handleSend}
            disabled={isLoading || (!input.trim() && !image)}
            aria-label="Send message"
          >
            ➤
          </button>
        </div>
      </div>
    </section>
  );
}
