import { useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { Main } from "./components/Main";

function App() {
   const [allChats, setAllChats] = useState([]);
   const [activeChatId, setActiveChatId] = useState(null);

   const handleNewChat = () => {
    setActiveChatId(null); 
  };

   const handleSelectChat = (chatId) => {
    setActiveChatId(chatId);
  };

   const activeChat = allChats.find((chat) => chat.id === activeChatId) || null;

  return (
    <div className="flex h-screen bg-zinc-800">
      <Sidebar
        allChats={allChats}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        activeChatId={activeChatId}
      />
      <Main
        key={activeChatId}
        activeChat={activeChat}
        setActiveChatId={setActiveChatId}
        allChats={allChats}
        setAllChats={setAllChats}
      />
    </div>
  );
}

export default App;
