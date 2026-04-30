import { ChatWindow } from '@/components/chat/ChatWindow';

export default function AskPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-7.25rem)] max-w-4xl flex-col p-4 md:min-h-screen md:p-8">
      <div className="mb-6 md:mb-8 text-center">
        <h1 className="mb-3 text-4xl font-bold text-white md:text-5xl drop-shadow-md">Ask Election AI</h1>
        <p className="text-purple-200 text-lg">Get neutral, factual answers to your questions about the election process, voting, and registration.</p>
      </div>
      
      <div className="flex-1 w-full animate-in fade-in slide-in-from-bottom-8 duration-700">
        <ChatWindow />
      </div>
    </div>
  );
}
