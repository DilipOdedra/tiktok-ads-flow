import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { authService } from '@/services/authService';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { gsap } from 'gsap';

export function LoginPage() {
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { login } = useAuth();

    const code = searchParams.get('code');
    const error = searchParams.get('error');
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // GSAP Animation
        const ctx = gsap.context(() => {
            gsap.from(".login-card", {
                y: 30,
                opacity: 0,
                duration: 0.8,
                ease: "power3.out",
                delay: 0.2
            });
            gsap.from(".logo-anim", {
                scale: 0.8,
                opacity: 0,
                duration: 0.6,
                ease: "back.out(1.7)",
            });
            gsap.from(".login-header h1", {
                y: 10,
                opacity: 0,
                duration: 0.5,
                delay: 0.3
            });
            gsap.from(".login-header p", {
                y: 10,
                opacity: 0,
                duration: 0.5,
                delay: 0.4
            });
        }, containerRef);
        return () => ctx.revert();
    }, []);

    const handleConnect = () => {
        setIsLoading(true);
        // Simulate redirection delay
        setTimeout(() => {
            window.location.href = authService.initiateLogin();
        }, 800);
    };

    // If we have a code, we auto-trigger login
    if (code) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50/50">
                <Card className="w-[350px]">
                    <CardHeader>
                        <CardTitle>Authenticating...</CardTitle>
                        <CardDescription>Exchanging code for token</CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-center py-6">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div ref={containerRef} className="flex min-h-screen flex-col items-center justify-center bg-gray-100 p-4 dark:bg-zinc-950">
            <div className="mb-8 text-center login-header">
                <div className="logo-anim mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-black text-white p-3">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" fill="currentColor" className="w-8 h-8">
                        <path d="M448 209.91a210.06 210.06 0 0 1-122.77-39.25V349.38A162.55 162.55 0 1 1 185 188.31V278.2a74.62 74.62 0 1 0 52.23 71.18V0l88 0a121.18 121.18 0 0 0 1.86 22.17h0A122.18 122.18 0 0 0 381 102.39a121.43 121.43 0 0 0 67 20.14z" />
                    </svg>
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-50">
                    TikTok Ads Manager
                </h1>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    Create premium ad campaigns efficiently
                </p>
            </div>

            <Card className="login-card w-full max-w-md shadow-lg border-2 border-gray-100 dark:border-zinc-800">
                <CardHeader className="text-center">
                    <CardTitle className="text-xl">Welcome Back</CardTitle>
                    <CardDescription>
                        Connect your TikTok account to get started
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Button
                        className="w-full h-12 text-base font-semibold bg-[#000000] hover:bg-[#252525] text-white flex gap-2 transition-transform active:scale-95"
                        onClick={handleConnect}
                        disabled={isLoading}
                    >
                        {isLoading ? "Connecting..." : "Connect TikTok Ads Account"}
                    </Button>

                    {error && (
                        <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md border border-red-100">
                            {error === 'access_denied' ? 'Access was denied. Please try again.' : 'An error occurred during authentication.'}
                        </div>
                    )}
                </CardContent>
                <CardFooter className="flex justify-center">
                    <p className="text-xs text-muted-foreground text-center max-w-xs">
                        By connecting, you agree to our Terms of Service and Privacy Policy.
                        This is a simulated OAuth flow.
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
}
