import { useState, useEffect, useRef } from "react";
import { askGemini } from "../utils/Gemini";

const LoadingSpinner = () => (
  <svg
    className="animate-spin h-5 w-5 text-white"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    ></circle>
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    ></path>
  </svg>
);

export const Main = ({ activeChat, setActiveChatId, allChats, setAllChats }) => {
  const [question, setQuestion] = useState("");
  const [conversation, setConversation] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [typingAnswer, setTypingAnswer] = useState("");
  const chatContainerRef = useRef(null);

  useEffect(() => {
    setConversation(activeChat ? activeChat.messages : []);
  }, [activeChat]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [conversation, typingAnswer]);

  useEffect(() => {
    const lastTurn = conversation[conversation.length - 1];
    if (lastTurn && lastTurn.role === 'model') {
      let i = 0;
      setTypingAnswer("");
      const intervalId = setInterval(() => {
        if (i < lastTurn.content.length) {
          setTypingAnswer((prev) => prev + lastTurn.content.charAt(i));
          i++;
        } else {
          clearInterval(intervalId);
        }
      }, 15);
      return () => clearInterval(intervalId);
    }
  }, [conversation]);


  const handleSubmit = async (e, prompt = question) => {
    if (e) e.preventDefault();
    if (!prompt || isLoading) return;

    setIsLoading(true);
    const currentQuestion = prompt;
    setQuestion(""); 

    const userMessage = { role: 'user', content: currentQuestion };

    setConversation(prev => [...prev, userMessage]);

    const result = await askGemini(currentQuestion);
    const aiMessage = { role: 'model', content: result };

    if (activeChat) {
      const updatedChats = allChats.map(chat =>
        chat.id === activeChat.id
          ? { ...chat, messages: [...chat.messages, userMessage, aiMessage] }
          : chat
      );
      setAllChats(updatedChats);
    } else {
      const newChatId = Date.now();
      const newChat = {
        id: newChatId,
        title: currentQuestion.substring(0, 40) + "...", 
        messages: [userMessage, aiMessage]
      };
      setAllChats(prev => [...prev, newChat]);
      setActiveChatId(newChatId);  
    }
    
    setIsLoading(false);
  };
  
  const handleExampleClick = (prompt) => {
    handleSubmit(null, prompt);
  };

  return (
    <div className="flex flex-col h-screen bg-zinc-800 text-white w-full">
      {/* Main Chat Area */}
      <div
        ref={chatContainerRef}
        className="flex-grow p-6 overflow-y-auto space-y-6"
      >
        {conversation.length > 0 ? (
          conversation.map((turn, index) => (
            <div key={index}>
              {/* User's Question */}
              {turn.role === 'user' && (
                <div className="flex items-start gap-3 justify-end">
                  <p className="bg-blue-600 rounded-2xl p-4 max-w-xl">
                    {turn.content}
                  </p>
                  <div className="w-10 h-10 rounded-full bg-zinc-600 flex items-center justify-center font-bold text-sm flex-shrink-0">
                    You
                  </div>
                </div>
              )}
              
              {/* AI's Answer */}
              {turn.role === 'model' && (
                <div className="flex items-start gap-3 mt-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-sm flex-shrink-0">
                    AI
                  </div>
                  <p className="bg-zinc-700 rounded-2xl p-4 max-w-xl">
                    {index === conversation.length - 1 ? typingAnswer : turn.content}
                  </p>
                </div>
              )}
            </div>
          ))
        ) : (
          // Welcome Screen for a new chat
          <div className="flex flex-col items-center justify-center h-full text-center">
            <h1 className="text-5xl font-bold mb-4">Chatbot</h1>
            <p className="text-zinc-400 mb-8">Your personal AI assistant</p>
            <div className="grid grid-cols-2 gap-4 w-full max-w-2xl">
              <button onClick={() => handleExampleClick("Explain quantum computing in simple terms")} className="bg-zinc-700 p-4 rounded-lg hover:bg-zinc-600 transition-colors">Explain quantum computing</button>
              <button onClick={() => handleExampleClick("Got any creative ideas for a 10 year old’s birthday?")} className="bg-zinc-700 p-4 rounded-lg hover:bg-zinc-600 transition-colors">Creative birthday ideas</button>
              <button onClick={() => handleExampleClick("How do I make an HTTP request in Javascript?")} className="bg-zinc-700 p-4 rounded-lg hover:bg-zinc-600 transition-colors">HTTP request in JS</button>
              <button onClick={() => handleExampleClick("What's the best way to learn a new language?")} className="bg-zinc-700 p-4 rounded-lg hover:bg-zinc-600 transition-colors">Learn a new language</button>
            </div>
          </div>
        )}
        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex items-start gap-3 mt-4">
            <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-sm flex-shrink-0">AI</div>
            <p className="bg-zinc-700 rounded-2xl p-4">Thinking...</p>
          </div>
        )}
      </div>

      {/* Input Form */}
      <div className="flex-shrink-0 p-6 bg-zinc-800">
        <div className="max-w-4xl mx-auto">
          <form
            onSubmit={handleSubmit}
            className="bg-zinc-700 rounded-xl p-2 flex items-center"
          >
            <input
              className="w-full bg-transparent outline-none p-3"
              placeholder="Ask me Anything..."
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required
            />
            <button
              className="p-3 w-12 h-12 flex items-center justify-center rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors disabled:bg-zinc-600 disabled:cursor-not-allowed"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? <LoadingSpinner /> : (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" />
                </svg>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};