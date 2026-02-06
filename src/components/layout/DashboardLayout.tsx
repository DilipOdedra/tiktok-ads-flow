import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';

export function DashboardLayout() {
    const { user, isAuthenticated, isLoading, logout } = useAuth();


    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
                <div className="animate-pulse flex flex-col items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary/20"></div>
                    <p className="text-muted-foreground">Loading session...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="min-h-screen bg-background text-foreground relative overflow-hidden select-none">
            {/* Ambient Animated Background */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute top-[20%] right-[0%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px] animate-pulse delay-1000" />
            </div>

            {/* Glass Header */}
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/60 backdrop-blur-xl supports-[backdrop-filter]:bg-background/40">
                <div className="container flex h-16 items-center justify-between mx-auto px-4 lg:px-8">
                    <div className="flex items-center gap-2.5 font-bold text-xl tracking-tight">
                        <div className="h-9 w-9 bg-gradient-to-br from-primary to-accent text-black flex items-center justify-center rounded-xl shadow-lg shadow-primary/20">
                            <span className="font-extrabold text-lg">T</span>
                        </div>
                        <span className="hidden sm:inline-block bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                            Ads Manager
                        </span>
                    </div>

                    <div className="flex items-center gap-3 md:gap-6">
                        <div className="hidden md:flex items-center gap-2 text-sm font-medium text-muted-foreground bg-secondary/50 border border-white/5 px-4 py-1.5 rounded-full backdrop-blur-md">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                            </span>
                            <span className="truncate max-w-[150px]">{user?.name}</span>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => logout()}
                            className="text-muted-foreground hover:text-white hover:bg-white/10 transition-colors"
                        >
                            Logout
                        </Button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-8 lg:py-12 relative z-10 animate-in fade-in duration-500 slide-in-from-bottom-4">
                <Outlet />
            </main>
        </div>
    );
}
