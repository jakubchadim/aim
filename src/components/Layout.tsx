import { useState, type ReactNode } from 'react';

type LayoutProps = {
    children: ReactNode,
    className?: string,
};

export function Layout(props: LayoutProps) {
    const { children } = props;
    const [isSidebarOpen, setSidebarOpen] = useState(true);

    return (
        <div className="flex h-screen w-full bg-gray-50 overflow-hidden">
            {/*<aside*/}
            {/*    className={`bg-white border-r border-gray-200 flex flex-col h-full shadow-sm transition-all duration-300 ${*/}
            {/*        isSidebarOpen ? 'w-64' : 'w-20'*/}
            {/*    }`}*/}
            {/*>*/}
            {/*    <header className="p-4 border-b border-gray-200">*/}
            {/*        <div className="flex items-center justify-between">*/}
            {/*            <div className={`flex items-center space-x-3 overflow-hidden transition-opacity ${isSidebarOpen ? 'opacity-100' : 'opacity-0'}`}>*/}
            {/*                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">*/}
            {/*                    <span className="text-white font-bold text-sm">D</span>*/}
            {/*                </div>*/}
            {/*                <span className="font-semibold whitespace-nowrap">Dashboard</span>*/}
            {/*            </div>*/}
            {/*            <button*/}
            {/*                onClick={() => setSidebarOpen(!isSidebarOpen)}*/}
            {/*                className="p-2 hover:bg-gray-100 rounded-md transition-colors"*/}
            {/*                aria-label={isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}*/}
            {/*            >*/}
            {/*                <svg className={`w-5 h-5 transition-transform ${isSidebarOpen ? '' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>*/}
            {/*            </button>*/}
            {/*        </div>*/}
            {/*    </header>*/}
            {/*    <nav className="flex-1 px-4 py-6"></nav>*/}
            {/*</aside>*/}

            <main className="flex-1 flex flex-col min-w-0">
                <div className="flex-1 overflow-hidden">
                    {children}
                </div>
            </main>
        </div>
    );
}
