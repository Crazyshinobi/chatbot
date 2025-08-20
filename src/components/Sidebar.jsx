
export const Sidebar = ({ allChats, onNewChat, onSelectChat, activeChatId }) => {
   const history = allChats.map(chat => ({ id: chat.id, title: chat.title }));

  return (
    <div className="flex flex-col h-screen w-72 bg-zinc-900 text-zinc-300">
      {/* Header section for New Chat button */}
      <div className="p-4">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-3 p-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
        >
          {/* <PlusIcon /> */}
          New Chat
        </button>
      </div>

       <div className="flex-grow overflow-y-auto px-4">
        <h2 className="text-sm font-semibold text-zinc-500 mb-2 px-3">Recent History</h2>
        <ul className="space-y-1">
          {history.map((item) => (
            <li key={item.id}>
              <a
                href="#"
                onClick={() => onSelectChat(item.id)}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:bg-zinc-800 transition-colors ${
                  activeChatId === item.id ? "bg-zinc-800 text-white" : ""
                }`}
              >
                {/* <MessageIcon /> */}
                <span className="truncate flex-grow">{item.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

     </div>
  );
};