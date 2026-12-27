import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { post, errMsg } from '../api.js';
import './merlin.css';

export default function Merlin() {
  const [messages, setMessages] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const logRef = useRef(null);

  async function sendMessage(event) {
    event.preventDefault();

    const content = input.trim();
    if (!content || busy) return;

    const updatedMessages = [
      ...messages,
      { role: 'user', content }
    ];

    setMessages(updatedMessages);
    setInput('');
    setBusy(true);
    setError('');
    setRecommendations([]);

    try {
      const result = await post('/merlin/chat', {
        messages: updatedMessages
      });

      if (!result || typeof result.answer !== 'string') {
        throw new Error('Merlin returned an unexpected response.');
      }

      setMessages(current => [
        ...current,
        { role: 'assistant', content: result.answer }
      ]);

      setRecommendations(
        Array.isArray(result.recommendations)
          ? result.recommendations
          : []
      );

      requestAnimationFrame(() => {
        if (logRef.current) {
          logRef.current.scrollTop = logRef.current.scrollHeight;
        }
      });

    } catch (err) {
      setError(errMsg(err));
      setMessages(current => current.slice(0, -1));
      setInput(content);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="merlin-page">

      <div className="merlin-heading">
        <div>
          <span className="merlin-eyebrow">YOUR READING COMPANION</span>
          <h1>A little conversation with Merlin</h1>
          <p>
            Looking for your next favourite story?
            Or simply want to talk about what you are reading?
            Merlin is here.
          </p>
        </div>
        <div className="merlin-symbol" aria-hidden="true">✧</div>
      </div>

      <div className="merlin-layout">

        <aside className="merlin-intro card">
          <div className="merlin-avatar">M</div>
          <span className="pill moss">Your companion</span>
          <h2>Meet Merlin</h2>
          <p>
            A little guide through the world of books.
            Ask questions, explore genres, or discover
            something new from the BookShare catalogue.
          </p>

          <div className="merlin-suggestions">
            <span className="hand">You could ask...</span>

            {[
              'Recommend a book for a quiet evening.',
              'Find a mystery book in the catalogue.',
              'Help me choose my next read.',
              'What should I read after a fantasy novel?'
            ].map((question, index) => (
              <button
                key={index}
                type="button"
                className="merlin-suggestion"
                disabled={busy}
                onClick={() => setInput(question)}
              >
                <span>✦</span> {question}
              </button>
            ))}
          </div>
        </aside>

        <div className="merlin-conversation card">
          <div className="merlin-chat-heading">
            <div>
              <h2>Our little reading room</h2>
              <span className="muted small">
                A conversation, one page at a time.
              </span>
            </div>
            <span className="pill honey">✧ Merlin</span>
          </div>

          <div className="merlin-log" ref={logRef} aria-live="polite">

            {messages.length === 0 && (
              <div className="merlin-welcome">
                <div className="merlin-welcome-icon">📖</div>
                <h3>Where shall we begin?</h3>
                <p>
                  Tell me what you enjoy reading,
                  or ask me to explore the catalogue with you.
                </p>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={index}
                className={`merlin-message ${
                  message.role === 'user' ? 'merlin-user' : 'merlin-assistant'
                }`}
              >
                {message.role === 'assistant' && (
                  <span className="merlin-message-label">✧ Merlin</span>
                )}
                <p>{message.content}</p>
              </div>
            ))}

            {busy && (
              <div className="merlin-message merlin-assistant">
                <span className="merlin-message-label">✧ Merlin</span>
                <p>Let me turn a few pages... ✨</p>
              </div>
            )}
          </div>

          {error && (
            <div className="note err merlin-error" role="alert">
              {error}
            </div>
          )}

          <form className="merlin-form" onSubmit={sendMessage}>
            <input
              value={input}
              onChange={event => setInput(event.target.value)}
              placeholder="Tell Merlin what's on your mind..."
              maxLength={4000}
              disabled={busy}
              aria-label="Message Merlin"
            />
            <button
              className="btn"
              type="submit"
              disabled={busy || !input.trim()}
            >
              {busy ? 'Thinking...' : 'Send ✧'}
            </button>
          </form>
        </div>
      </div>

      {recommendations.length > 0 && (
        <section className="merlin-recommendations">
          <div className="section-title">
            <h2>Stories Merlin found</h2>
            <span className="hand">From your library</span>
          </div>

          <div className="grid">
            {recommendations.map((book, index) => {
              const bookId = book.book_id ?? book.bookId;

              return (
                <article className="card merlin-book" key={bookId ?? index}>
                  <div className="merlin-book-cover">
                    <span>✧</span>
                    <strong>{book.title}</strong>
                    <small>{book.author}</small>
                  </div>

                  <div className="merlin-book-info">
                    <h3>{book.title}</h3>
                    <p className="muted small">by {book.author}</p>

                    {book.genre && (
                      <span className="pill lilac">{book.genre}</span>
                    )}

                    {book.description && (
                      <p className="merlin-book-description">
                        {book.description}
                      </p>
                    )}

                    <span className={`pill ${book.available ? 'moss' : 'muted'}`}>
                      {book.available ? 'Available' : 'Currently unavailable'}
                    </span>

                    {bookId != null && (
                      <Link className="btn small" to={`/books/${bookId}`}>
                        Explore book
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <p className="merlin-footnote">
        A quiet corner for curious readers. ✧
      </p>
    </section>
  );
}